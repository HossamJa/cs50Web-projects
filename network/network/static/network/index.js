const loggedUserElement = document.getElementById('logged-user-data');
const loggedUser = loggedUserElement
    ? JSON.parse(loggedUserElement.textContent)
    : {};

export const APP = {
    userId: loggedUser.id,
    username: loggedUser.username,
    csrf: document.querySelector('[name=csrfmiddlewaretoken]')?.value
};

const profileElement = document.getElementById('profile-user-data');
export const PROFILE = profileElement
    ? JSON.parse(profileElement.textContent)
    : {};

document.addEventListener('DOMContentLoaded', function() {

    const create_post_section = document.querySelector(".create-post")
    if (create_post_section) create_post(create_post_section, 'index');

    const page = document.body.dataset.page;

    if (page === 'index') {
        load_posts('index');
    };

    const following_page = document.querySelector('#following');
    if (following_page) {
        following_page.addEventListener('click', () => {
            const new_post_area = document.querySelector('.new-post');
            if (new_post_area){
               new_post_area.remove();
            }
            load_posts('following');
        });
    };

});

export function create_post(section, page) {

    if (!section) {
        section = document.createElement('div');
    };

    section.classList.add('create-post');
    
    // Profile link
    const profile_link = document.createElement('a')
    profile_link.href = `/profile/${APP.userId}`

    // Avatar
    const avatarArea = document.createElement('div');
    avatarArea.className = 'photo-profile';

    updateAvatarPreview(
        APP.username,
        loggedUser.photo_url,
        loggedUser.profile_color,
        avatarArea
    );

    profile_link.appendChild(avatarArea);
    section.appendChild(profile_link);

    // Post Text
    const textArea = document.createElement('textarea');
    textArea.className = 'new-post-text';
    textArea.name = 'create-text-input';
    textArea.placeholder = `What's on your mind ${APP.username}?`;
    section.appendChild(textArea);

    // Post Images
    const imageInputArea = document.createElement('div');
    imageInputArea.className = 'image-input-area';
    imageInputArea.title = 'Add an Image';

    const image_input = document.createElement('input');
    image_input.type = 'file';
    image_input.accept = 'image/*';

    // Visible image preview
    const image_preview = document.createElement('div');
    image_preview.className = 'image-preview';
    
    textArea.after(image_preview);

    // When user selects image
    handleImagePreview(image_input, image_preview, 'post-img')

    imageInputArea.append(image_input);

    imageInputArea.addEventListener('click', () => image_input.click());

    const btnsArea = document.createElement('div');
    btnsArea.className = 'post-btns-area';

    section.appendChild(btnsArea);
    
    const post_btn = document.createElement('button');
    post_btn.className = 'btn btn-primary';
    post_btn.textContent = 'Post';
    post_btn.disabled = true;

    btnsArea.append(imageInputArea, post_btn);

    textArea.addEventListener('input', (event) => {
        post_btn.disabled = event.target.value === '' ? true : false; 
    });

    post_btn.addEventListener('click', async () => {
        
        const formData = new FormData();
        const post_text = textArea.value;        

        post_btn.disabled = true;

        if (!post_text.trim()) {
            show_alert('Post cannot be empty', 'danger');
            post_btn.disabled = false;
            return;
        };

        formData.append('body_text', post_text)
        if (image_input.files[0]) {
            formData.append('image', image_input.files[0]);
        };

        try {
            const response = await fetch('/create_post', {
                method: 'POST',
                headers: {
                    'X-CSRFToken': APP.csrf,
                },
                credentials: 'same-origin',
                body: formData
            });

            const result = await response.json();

            if (result.error) {
                show_alert(result.error, 'danger');
                post_btn.disabled = false;
            }
            else {
                show_alert(result.message, 'success');
                // clearing the post form
                textArea.value = "";
                image_input.value = "";
                image_preview.innerHTML = '';

                if (page === 'profile') {
                    load_posts('profile', 1, PROFILE.id);
                } else {
                    load_posts(page);
                }

                post_btn.disabled = true;
                closeModal();    
            };
        }
        catch (error) {
            console.error(error);
            show_alert('Something went wrong!', 'danger');
            post_btn.disabled = false;
        };

    });
}

export async function load_posts(page, page_number = 1, user_id = null) {

    let url = `/posts/${page}?page=${page_number}`;
    const posts_area = document.querySelector(`.posts_area`);

    // See if the posts are for a profile page
    if (page === 'profile' && user_id) {
        url += `&user_id=${user_id}`;
    }
    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Failed to fetch Posts`);
        };

        const posts_data = await response.json();

        if (posts_data['posts'].length === 0) {
            posts_area.innerHTML = renderEmptyState(page);
            return;
        };
        // clear old content
        posts_area.innerHTML = '';

        posts_data['posts'].forEach(post => {
            build_content_card('post', post, posts_area);
        });
        

        // ================= Pagination UI =================
        const pagination = document.createElement('div');
        pagination.className = 'pagination-controls mt-3';

        if (posts_data.has_previous) {
            const prev = document.createElement('button');
            prev.textContent = 'Previous';
            prev.onclick = () => {
                load_posts(page, page_number - 1, user_id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };
            pagination.appendChild(prev);
        }

        if (posts_data.has_next) {
            const next = document.createElement('button');
            next.textContent = 'Next';
            next.onclick = () => {
                load_posts(page, page_number + 1, user_id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            };
            pagination.appendChild(next);
        }

        posts_area.appendChild(pagination);
    }
    catch (error){
        console.error(error);
        posts_area.innerHTML = `<p class="text-danger">Error loading posts.</p>`;
    };
}

function edit_content(tag, edit_btn, card, content_id) {

    // Disable the edit button
    if (card.querySelector(`.${tag}-edit`)) return;

    const textElement = card.querySelector(`.${tag}-text`);

    // Create a text form for edititng the content text
    const textArea = document.createElement('textarea');
    textArea.className = `form-control ${tag}-edit`;
    textArea.value = textElement.textContent;

    // replacing the content text element with the editing text area
    textElement.replaceWith(textArea);

    // Cancel button 
    const cancel_btn = document.createElement('button');
    cancel_btn.className = 'btn btn-danger btn-sm mt-2';
    cancel_btn.textContent = 'Cancel';
    
    textArea.after(cancel_btn);

    // Focus on the text input
    textArea.focus();

    cancel_btn.addEventListener('click', () => {
        textArea.replaceWith(textElement);
        save_btn.remove();
        cancel_btn.remove();
        edit_btn.disabled = false;
    });

    // Save button
    const save_btn = document.createElement('button');
    save_btn.className = 'btn btn-success btn-sm mt-2';
    save_btn.textContent = 'Save';

    cancel_btn.after(save_btn);

    textArea.addEventListener('input', (event) => {
        save_btn.disabled = event.target.value === '' ? true : false;
    });

    save_btn.addEventListener('click', async () => {
        
        // Disable button while saving
        save_btn.disabled = true;
        
        const new_text = textArea.value;

        // Trim input
        if (!new_text.trim()) {
            show_alert(`${tag} cannot be empty`, 'danger');
            return;
        }

        try {
            const response = await fetch(`/edit_content/${tag}/${content_id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': APP.csrf
                },
                body: JSON.stringify({body_text: new_text})
            });

            const result = await response.json();
            if (result.error) {
                show_alert(result.error, 'danger');
                save_btn.disabled = false;
                return;
            }

            // Replace back with text
            const updatedText = document.createElement('p');
            updatedText.className = `${tag}-text`;
            updatedText.textContent = new_text;

            textArea.replaceWith(updatedText);
            save_btn.remove();
            cancel_btn.remove();

            show_alert(`${tag} updated successfully`, 'success');
            edit_btn.disabled = false;
        }
        catch (error) {
            show_alert(`Failed to update the ${tag}`, 'danger');
            console.error(`Error when updating a ${tag}: ${error}`);
        };
        
        save_btn.disabled = false;
    });
}

function delete_content(tag, content_id, card) {
    // Ask for confirmation
    Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!'
    }).then(async (result) => {
        if (result.isConfirmed) {
            // Proceed with deletion
            try {
                const response = await fetch(`/delete/${tag}/${content_id}`, {
                    method: 'POST',
                    headers: {'X-CSRFToken': APP.csrf},
                });

                const result = await response.json();
                if (result.error) {
                    show_alert(result.error[0], 'danger');
                    return;
                }
                show_alert(result.message, 'success');
                
                card.classList.add('fade-out');
                setTimeout(() => {
                    card.remove();
                }, 300);

            } catch(error) {
                show_alert(`Faild to delete ${tag}`, 'danger');
                console.error(error);
            }
        } else {
            show_alert(`${tag} deletion canceled.`, 'info');
        }
    })
}

function like_content(tag, like_btn, likes_count, content) {

    let isLiked = content.liked;

    updateUI();

    like_btn.addEventListener('click', async () => {
        
        // Redirect to login page if not logged-in
        if (!APP.userId){
            window.location.href = "/login";
            return; 
        };

        // Optimistic UI
        isLiked = !isLiked;
        updateUI();

        try {
            const response = await fetch(`/like/${tag}/${content.id}`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': APP.csrf
                }
            });

            const data = await response.json();

            if (data.error) {
                throw new Error(data.error);
            }

            // Sync with backend
            isLiked = data.liked;
            likes_count.textContent = data.likes_count;
            updateUI();

        } catch (error) {
            console.error(error);

            // rollback UI if failed
            isLiked = !isLiked;
            updateUI();

            show_alert('Something went wrong', 'danger');
        }
    });

    function updateUI() {
        like_btn.innerHTML = isLiked
            ? '<i class="bi bi-heart-fill text-danger"></i>'
            : '<i class="bi bi-heart"></i>';
    }
}

function add_reply(comment_btn, comments_count, card, post_id, comment_id=null, repliesContainer) {
    comment_btn.addEventListener('click', () => {

        if (!APP.userId){
            window.location.href = "/login";
            return; 
        };

        const replyContainer = card.querySelector('.reply-input-container');

        // Prevent multiple inputs
        if (replyContainer.querySelector('.comment-text')) return;

        comment_btn.disabled = true;

        const textArea = document.createElement('textarea');
        textArea.className = 'form-control comment-text';
        textArea.placeholder = 'Write a comment...';

        replyContainer.appendChild(textArea);

        // Comment Images
        const imageInputArea = document.createElement('div');
        imageInputArea.className = 'image-input-area comment-image';
        imageInputArea.title = 'Add an Image';

        const image_input = document.createElement('input');
        image_input.type = 'file';
        image_input.accept = 'image/*';
        imageInputArea.appendChild(image_input);

        // Visible image preview
        const image_preview = document.createElement('div');
        image_preview.className = 'cmnt-image-preview';
        textArea.after(image_preview);

        // When user selects image
        handleImagePreview(image_input, image_preview, 'comment-img')

        imageInputArea.addEventListener('click', () => image_input.click());

        // btns section
        const btnsArea = document.createElement('div');
        btnsArea.className = "reply-btns-area";
        image_preview.after(btnsArea);

        const cancel_btn = document.createElement('button');
        cancel_btn.className = 'btn btn-danger btn-sm mt-2';
        cancel_btn.textContent = 'Cancel';


        const add_reply_btn = document.createElement('button');
        add_reply_btn.className = 'btn btn-primary mt-2';
        add_reply_btn.textContent = 'Add Comment';
        add_reply_btn.disabled = true;

        btnsArea.append(imageInputArea, cancel_btn, add_reply_btn);

        // Focus on the text input
        textArea.focus();

        textArea.addEventListener('input', (event) => {
            add_reply_btn.disabled = event.target.value.trim() === '';
        });

        cancel_btn.addEventListener('click', () => {
            textArea.remove();
            add_reply_btn.remove();
            cancel_btn.remove();
            imageInputArea.remove()
            image_preview.remove();
            comment_btn.disabled = false;
        });

        add_reply_btn.addEventListener('click', async () => {

            add_reply_btn.disabled = true;

            const reply_text = textArea.value.trim();

            if (!reply_text) {
                show_alert('Comment cannot be empty', 'danger');
                add_reply_btn.disabled = false;
                return;
            }

            const formData = new FormData();
            
            formData.append('body_text', reply_text);
            formData.append('parent_id', comment_id);

            if (image_input.files[0]) {
                formData.append('image', image_input.files[0]);
            }

            try {
                const response = await fetch(`/comment/${post_id}`, {
                    method: 'POST',
                    headers: {
                        'X-CSRFToken': APP.csrf
                    },
                    body: formData
                });

                const result = await response.json();

                if (result.error) {
                    show_alert(result.error, 'danger');
                    add_reply_btn.disabled = false;
                    return;
                }
                 
                // Sync with backend
                comments_count.textContent = parseInt(comments_count.textContent) + 1;

                // Clean UI
                imageInputArea.remove();
                replyContainer.replaceChildren();

                comment_btn.disabled = false;

                const wrapper = document.createElement('div');
                wrapper.style.marginLeft = '20px';

                build_content_card('comment', result.comment, wrapper);

                repliesContainer.appendChild(wrapper);
                if (!repliesContainer.parentNode) {
                    card.appendChild(repliesContainer);
                }

                repliesContainer.style.display = '';

                show_alert(result.message, 'success');
            }
            catch(error) {
                show_alert('Failed to add comment', 'danger');
            }
        });
    });
}

function render_comments(comments, container, level = 0) {

    comments.forEach(comment => {
        const card = document.createElement('div');
        card.className = 'comment-card';

        // indentation
        card.style.marginLeft = `${level * 20}px`;

        // build comment UI
        build_content_card('comment', comment, card);

        // append to parent
        container.appendChild(card);

    });
}

function build_content_card(tag, content, content_area) {
        
    const card = document.createElement('div');
    card.className = `${tag}-card`;

    // Content Meta Data
    const content_meta = document.createElement('div');
    content_meta.className = `${tag}-meta`;
    
    // Profile link
    const profile_link = document.createElement('a')
    profile_link.href = `/profile/${content.user_id}`

    // Avatar
    const avatarArea = document.createElement('div');
    avatarArea.className = 'photo-profile';

    updateAvatarPreview(
        content.user,
        content.user_avatar,
        content.user_color,
        avatarArea
    );

    // Username
    const usernameArea = document.createElement('span');
    usernameArea.className = `${tag}-user`;
    usernameArea.textContent = content.user;

    profile_link.append(avatarArea, usernameArea);

    // Date 
    const dateArea = document.createElement('span');
    dateArea.className = `${tag}-date`;
    dateArea.textContent = content.created_at;

    content_meta.append(profile_link, dateArea);

    card.appendChild(content_meta);

    // Content Actions Menu
    if (content.user_id == APP.userId) {
        content_actions(tag, card, content.id, content_meta);
    };

    // Content section
    const content_section = document.createElement('div');
    content_section.className = `${tag}-content-section`;

    // Content Text
    const content_text = document.createElement('div');
    content_text.className = 'content-text';
    
    const text = document.createElement('p');
    text.className = `${tag}-text`;
    display_text(content.body_text, text)
    
    content_text.appendChild(text);

    content_section.appendChild(content_text);

    // Content Image
    if (content.image){
        const contentImageArea = document.createElement('div');
        contentImageArea.className = `${tag}-img-area`;

        const content_img = document.createElement('img');
        content_img.src = content.image;
        content_img.className = `${tag}-img`;
        contentImageArea.appendChild(content_img);

        content_section.appendChild(contentImageArea);
        // Double-click the image to like
        contentImageArea.addEventListener('dblclick', () => like_btn.click());
    };

    card.appendChild(content_section);

    // Content Reactions
    const content_reacts = document.createElement('div');
    content_reacts.className = `${tag}-reacts d-flex align-items-center`;

    // --- Like Section ---
    const like_btn = document.createElement('button');
    like_btn.className = 'btn btn-link p-1 border-0';
    like_btn.innerHTML = content.liked
    ? '<i class="bi bi-heart-fill text-danger"></i>'
    : '<i class="bi bi-heart"></i>';

    const likes_count = document.createElement('span');
    likes_count.className = 'likes-count';
    likes_count.textContent = `${content.likes_count}`;

    // Like logic
    like_content(tag, like_btn, likes_count, content);
    
    // --- Reply Section ---
    const reply_btn = document.createElement('button');
    reply_btn.className = 'btn btn-link text-primary p-1 ml-2'; 
    reply_btn.innerHTML = '<i class="bi bi-chat"></i>';

    const replies_count = document.createElement('span');
    replies_count.className = 'replies-count';
    replies_count.textContent = `${content.replies_count}`;

    // Reply logic
    let comment_id;
    let post_id;
    if (tag === 'comment') {
        comment_id = content.id;
        post_id = content.post_id;
    }
    else if (tag === 'post') {
        comment_id = null;
        post_id = content.id;
    };

    const replyContainer = document.createElement('div');
    replyContainer.className = 'reply-input-container';
    card.append(content_reacts, replyContainer);

    const repliesContainer = document.createElement('div');
    repliesContainer.className = 'replies-container';

    add_reply(reply_btn, replies_count, card, post_id, comment_id, repliesContainer);

    // Load Comments for this content
    if (content.replies && content.replies.length > 0) {

        repliesContainer.style.display = 'none';
        repliesContainer.innerHTML = '';
        render_comments(content.replies, repliesContainer, 1);
        const viewComments = document.createElement('div');
        viewComments.className = 'view-comments';

        const show_comments = document.createElement('span');
        show_comments.classList = 'show-cmnts';
        show_comments.textContent = tag === 'post' ? 'View Comments' : 'View Replies' ;
        
        // Append all the elements in order
        viewComments.append(replies_count, show_comments);
        content_reacts.append(like_btn, likes_count, reply_btn, viewComments);            
        card.appendChild(repliesContainer);

        let isVisible = false;

        viewComments.addEventListener('click', () => {

            if (tag === 'post') {
                openModal({
                    content: (container) => {
                        render_full_post(content, container);
                    }
                });
                return;
            }
            // Toggle replies
            isVisible = !isVisible;

            if (isVisible) {
                repliesContainer.style.display = '';
                show_comments.textContent = 'Hide Replies';
            } else {
                repliesContainer.style.display = 'none';
                show_comments.textContent = 'View Replies';
            }
        });  
    } else {
        content_reacts.append(like_btn, likes_count, reply_btn, replies_count);
    }

    content_area.appendChild(card);
}


// Helper
export function show_alert(message, type = 'success') {

  const container = document.querySelector('#alert-container');

  const alert = document.createElement('div');
  alert.className = `alert alert-${type} alert-dismissible fade show`;
  alert.role = 'alert';

  alert.innerHTML = `
    ${message}
    <button type="button" class="close" data-dismiss="alert">&times;</button>
  `;

  container.appendChild(alert);

  // auto remove after 3s
  setTimeout(() => {
    alert.remove();
  }, 3000);
}

export function handleImagePreview(input, previewContainer, imgClass) {
    let currentUrl;

    input.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (currentUrl) URL.revokeObjectURL(currentUrl);

        currentUrl = URL.createObjectURL(file);

        previewContainer.innerHTML = '';

        // wrapper
        const wrapper = document.createElement('div');
        wrapper.className = 'image-preview-wrapper';

        // image
        const img = document.createElement('img');
        img.src = currentUrl;
        img.className = imgClass;

        // remove button
        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-image-btn';
        removeBtn.innerHTML = '&times;';

        removeBtn.addEventListener('click', () => {
            input.value = '';
            previewContainer.innerHTML = '';
            if (currentUrl) URL.revokeObjectURL(currentUrl);
        });

        wrapper.append(img, removeBtn);
        previewContainer.appendChild(wrapper);
    });
}

export function updateAvatarPreview(username, photo_url, color, pic_area){
    pic_area.innerHTML = '';
    
    if (photo_url) {
        const img = document.createElement('img');
        img.src = photo_url;
        img.className = 'avatar-img';
        pic_area.appendChild(img);
    } else {
        const fallback = document.createElement('div');
        fallback.className = 'avatar-fallback';
        fallback.textContent = username ? username[0] : '?';
        fallback.style.backgroundColor = color ? color : "#7f7777";

        pic_area.appendChild(fallback);
    }
}

export function openModal({ content }) {

    const modal = document.querySelector('#app-modal');
    const modalBody = document.querySelector('#modal-body');

    // Clear old content
    modalBody.replaceChildren();

    // Inject content
    if (typeof content === 'function') {
        content(modalBody); // render function
    } else if (content instanceof HTMLElement) {
        modalBody.appendChild(content);
    }

    // Show modal
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

export function closeModal() {
    const modal = document.querySelector('#app-modal');
    modal.classList.add('hidden');
    document.body.style.overflow = '';

    //Clear Modal
    const modal_body = document.querySelector('#modal-body');
    modal_body.classList.remove('create-post')
    modal_body.replaceChildren();

    const modal_content = document.querySelector('.modal-content');

    modal_content.style.background = '';
}

function display_text(body_text, text){
    const maxLength = 120;

    if (body_text.length > maxLength) {
        const shortText = body_text.slice(0, maxLength) + '...';

        text.textContent = shortText;

        const toggle = document.createElement('span');
        toggle.textContent = ' Show more';
        toggle.className = 'show-more';

        toggle.onclick = () => {
            if (toggle.textContent.includes('more')) {
                text.textContent = body_text;
                toggle.textContent = ' Show less';
            } else {
                text.textContent = shortText;
                toggle.textContent = ' Show more';
            }
            text.appendChild(toggle);
        };

        text.appendChild(toggle);
    } else {
        text.textContent = body_text;
    }
}

async function render_full_post(post, container) {

    const postWrapper = document.createElement('div');
    postWrapper.className = 'modal-post-view';

    build_content_card('post', post, postWrapper);

    const commentsContainer = document.createElement('div');
    commentsContainer.className = 'modal-comments';

    postWrapper.appendChild(commentsContainer);

    render_comments(post.replies, commentsContainer);

    container.appendChild(postWrapper);
}

function content_actions(tag, card, content_id, content_meta) {
    const menuWrapper = document.createElement('div');
    menuWrapper.className = 'menu-wrapper';

    const menuBtn = document.createElement('button');
    menuBtn.className = 'menu-btn';
    menuBtn.innerHTML = '<i class="bi bi-three-dots"></i>';

    const dropdown = document.createElement('div');
    dropdown.className = 'dropdown-menu hidden';

    // Create Menu Items
    const editItem = document.createElement('div');
    editItem.className = 'dropdown-item';
    editItem.textContent = 'Edit';

    const deleteItem = document.createElement('div');
    deleteItem.className = 'dropdown-item delete';
    deleteItem.textContent = 'Delete';

    // Attach Actions
    editItem.addEventListener('click', () => {
        edit_content(tag, editItem, card, content_id);
        dropdown.classList.add('hidden');
    });

    deleteItem.addEventListener('click', () => {
        delete_content(tag, content_id, card);
        dropdown.classList.add('hidden');
    });

    // Toggle Dropdown
    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        const isOpen = !dropdown.classList.contains('hidden');

        // Close all menus first
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.add('hidden');
        });

        // Toggle current
        if (!isOpen) {
            dropdown.classList.remove('hidden');
        }
    });
    
    dropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Build Structure
    dropdown.append(editItem, deleteItem);
    menuWrapper.append(menuBtn, dropdown);
    content_meta.appendChild(menuWrapper);
}

function renderEmptyState(type) {
    if (type === 'profile') {
        return `
            <div class="empty-state">
                <div class="empty-icon"><i class="bi bi-person"></i></div>
                <h5>No Posts Yet</h5>
                <p>This user hasn't shared anything yet.</p>
            </div>
        `;
    }

    if (type === 'following') {
        return `
            <div class="empty-state">
                <div class="empty-icon"><i class="bi bi-people"></i></div>
                <h5>No Posts</h5>
                <p>Follow people to see their posts here.</p>
            </div>
        `;
    }

    return `
        <div class="empty-state">
            <div class="empty-icon"><i class="bi bi-chat-dots"></i></div>
            <h5>No Posts Yet</h5>
            <p>Be the first to post something.</p>
        </div>
    `;
}
