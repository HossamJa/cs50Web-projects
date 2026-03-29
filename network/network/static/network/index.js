const APP = {
  userId: document.body.dataset.userId,
  username: document.querySelector('#username')?.textContent,
  csrf: document.querySelector('[name=csrfmiddlewaretoken]')?.value
};

document.addEventListener('DOMContentLoaded', function() {

    const create_post_section = document.querySelector(".create-post")
    if (create_post_section) create_post(create_post_section);

    const page = document.body.dataset.page;

    if (page === 'index') {
        load_posts('index');
    };

    const following_page = document.querySelector('#following');
    if (following_page) {
        following_page.addEventListener('click', () => {
            const new_post_area =document.querySelector('.new-post');
            if (new_post_area){
               new_post_area.remove();
            }
            load_posts('following');
        });
    };
});

function create_post(section) {

    if (!section) {
        section = document.createElement('div');
    };

    section.className = 'create-post';

    const textArea = document.createElement('textarea');
    textArea.className = 'new-post-text';
    textArea.id = 'post-text';
    textArea.placeholder = `What's on your mind ${APP.username}?`;
    section.appendChild(textArea);

    const post_btn = document.createElement('button');
    post_btn.className = 'btn btn-primary';
    post_btn.textContent = 'Post';
    post_btn.disabled = true;

    section.appendChild(post_btn);

    textArea.addEventListener('input', (event) => {
        post_btn.disabled = event.target.value === '' ? true : false; 
    });

    post_btn.addEventListener('click', async () => {
        
        const post_text = textArea.value;        

        post_btn.disabled = true;

        if (!post_text.trim()) {
            show_alert('Post cannot be empty', 'danger');
            post_btn.disabled = false;
            return;
        };

        try {
            const response = await fetch('/create_post', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': APP.csrf,
                },
                credentials: 'same-origin',
                body: JSON.stringify({post_text:post_text})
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
                load_posts('index')
                post_btn.disabled = true;                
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

    if (page !== 'profile') { 
        const page_title = document.querySelector('#page-title');

        switch(page) {
            case 'index':
                page_title.innerHTML = "<h1>All Posts</h1>";
                break;
            case 'following':
                page_title.innerHTML = "<h1>Following</h1>";
                break;
        };
    };

    const posts_area = document.querySelector('.posts_area');
    posts_area.innerHTML = ''; // clear old posts

    let url = `/posts/${page}?page=${page_number}`;
    
    // See if the posts are for a profile page
    if (page === 'profile' && user_id) {
        url += `&user_id=${user_id}`;
    }

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('Failed to fetch posts');
        }

        const data = await response.json();
        const posts = data.posts;

        if (posts.length === 0) {
            posts_area.innerHTML = '<p class="text-muted">No posts yet.</p>';
            return;
        }

        const fragment = document.createDocumentFragment();

        posts.forEach(post => {

            const card = document.createElement('div');
            card.className = 'post-card';

            // Post Meta Data
            const post_meta = document.createElement('div');
            post_meta.className = 'post-meta';
            
            post_meta.innerHTML = `
                <a href="/profile/${post.user_id}">
                    <span class="post-user">${post.user}</span>
                </a>
                <span class="post-date">${post.created_at}</span>
            `;

            card.appendChild(post_meta);

            // Edit Button
            if (post.user_id == APP.userId) {
                const edit_btn = document.createElement('button');
                edit_btn.className = 'edit-btn btn btn-sm btn-outline-secondary';
                edit_btn.textContent = 'Edit';

                post_meta.appendChild(edit_btn);

                edit_post(edit_btn, card, post.id); 
            };

            // Post Content
            const post_content = document.createElement('div');
            post_content.className = 'post-content';
            
            const post_text = document.createElement('p');
            post_text.className = 'post-text';
            post_text.textContent = post.body_text;
            
            post_content.appendChild(post_text);

            card.appendChild(post_content);
            
            // Post Reactions
            const post_reacts = document.createElement('div');
            post_reacts.className = 'post-reacts d-flex align-items-center mt-2';

            // --- Like Section ---
            const like_btn = document.createElement('button');
            like_btn.className = 'btn btn-link p-1 border-0';
            like_btn.innerHTML = post.liked
            ? '<i class="bi bi-heart-fill text-danger"></i>'
            : '<i class="bi bi-heart"></i>';

            const likes_count = document.createElement('span');
            likes_count.className = 'likes-count small fw-bold';
            likes_count.textContent = `${post.likes_count}`;

            // --- Comment Section ---
            const comment_btn = document.createElement('button');
            comment_btn.className = 'btn btn-link text-primary p-1 ml-2'; 
            comment_btn.innerHTML = '<i class="bi bi-chat"></i>';

            const comments_count = document.createElement('span');
            comments_count.className = 'comments-count small fw-bold';
            comments_count.textContent = `${post.comments_count}`;
            
            // Like logic
            like_post(like_btn, likes_count, post);
            
            // Comment logic
            add_comment(comment_btn, comments_count, card, post.id);

            // Append all the elements in order
            post_reacts.append(like_btn, likes_count, comment_btn, comments_count);

            card.appendChild(post_reacts);
            fragment.appendChild(card);
            
            // Double-click the post to like
            post_content.addEventListener('dblclick', () => like_btn.click());
        });

        posts_area.appendChild(fragment);

        // ================= Pagination UI =================
        const pagination = document.createElement('div');
        pagination.className = 'pagination-controls mt-3';

        if (data.has_previous) {
            const prev = document.createElement('button');
            prev.textContent = 'Previous';
            prev.onclick = () => load_posts(page, page_number - 1, user_id);
            pagination.appendChild(prev);
        }

        if (data.has_next) {
            const next = document.createElement('button');
            next.textContent = 'Next';
            next.onclick = () => load_posts(page, page_number + 1, user_id);
            pagination.appendChild(next);
        }

        posts_area.appendChild(pagination);

    } catch (error) {
        console.error(error);
        posts_area.innerHTML = '<p class="text-danger">Error loading posts.</p>';
    }
}

function edit_post(edit_btn, card, post_id) {

    edit_btn.addEventListener('click', () => {

        // Disable the edit eubtton
        if (card.querySelector('.post-edit')) return;

        const textElement = card.querySelector('.post-text');

        // Create a text form for edititng the post text
        const textArea = document.createElement('textarea');
        textArea.className = 'form-control post-edit';
        textArea.value = textElement.textContent;

        // replacing the post text element with the text form
        textElement.replaceWith(textArea);

        // Cancel button 
        const cancel_btn = document.createElement('button');
        cancel_btn.className = 'btn btn-danger btn-sm mt-2';
        cancel_btn.textContent = 'Cancel';
        
        textArea.after(cancel_btn);

        textArea.addEventListener('input', (event) => {
            save_btn.disabled = event.target.value === '' ? true : false;
        });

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

        save_btn.addEventListener('click', async () => {
            
            // Disable button while saving
            save_btn.disabled = true;
            
            const new_text = textArea.value;

            // Trim input
            if (!new_text.trim()) {
                show_alert('Post cannot be empty', 'danger');
                return;
            }

            try {
                const response = await fetch(`/edit_post/${post_id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': APP.csrf
                    },
                    body: JSON.stringify({post_text: new_text})
                });

                const result = await response.json();
                if (result.error) {
                    show_alert(result.error, 'danger');
                    save_btn.disabled = false;
                    return;
                }

                // Replace back with text
                const updatedText = document.createElement('p');
                updatedText.className = 'post-text';
                updatedText.textContent = new_text;

                textArea.replaceWith(updatedText);
                save_btn.remove();
                cancel_btn.remove();

                show_alert('Post updated successfully', 'success');
                edit_btn.disabled = false;
            }
            catch (error) {
                show_alert('Failed to update the post', 'danger');
                console.error(`Error when updating a post: ${error}`);
            };
            
            save_btn.disabled = false;
        });
    });
}

function like_post(like_btn, likes_count, post) {

    let isLiked = post.liked;

    updateUI();

    like_btn.addEventListener('click', async () => {

        // Redirect to login page if not logged-in
        if (APP.userId === "None"){
            window.location.href = "/login";
            return; 
        };

        // Optimistic UI
        isLiked = !isLiked;
        updateUI();

        try {
            const response = await fetch(`/like/${post.id}`, {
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

function add_comment(comment_btn, comments_count, card, post_id) {
    comment_btn.addEventListener('click', () => {

        if (card.querySelector('.comment-text')) return;

        // Redirect to login page if not logged-in
        if (APP.userId === "None"){
            window.location.href = "/login";
            return; 
        };

        // Create a text area for comment text
        const textArea = document.createElement('textarea');
        textArea.className = 'form-control comment-text';
        textArea.placeholder = 'Write a comment...';

        card.appendChild(textArea);

        textArea.addEventListener('input', (event) => {
            add_comment_btn.disabled = event.target.value === '' ? true : false;
        });
        
        // Cancel button 
        const cancel_btn = document.createElement('button');
        cancel_btn.className = 'btn btn-danger btn-sm mt-2';
        cancel_btn.textContent = 'Cancel';
        
        textArea.after(cancel_btn);

        cancel_btn.addEventListener('click', () => {
            textArea.remove();
            add_comment_btn.remove();
            cancel_btn.remove();
            comment_btn.disabled = false;
        });

        const add_comment_btn = document.createElement('button');
        add_comment_btn.className = 'btn btn-primary'
        add_comment_btn.textContent = 'Add Comment';
        add_comment_btn.disabled = true; // disable it untill there's input

        cancel_btn.after(add_comment_btn);

        add_comment_btn.addEventListener('click', async () => {
            // disable the save button while saving
            add_comment_btn.disabled = true;

            const comment_text = textArea.value;
            
            // Trim input
            if (!comment_text.trim()) {
                show_alert('Comment cannot be empty', 'danger');
                return;
            }
            
            try {
                const response = await fetch(`/comment/${post_id}`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRFToken': APP.csrf
                        },
                        body: JSON.stringify({comment_text: comment_text})
                });

                const result = await response.json();

                if (result.error) {
                    show_alert(result.error, 'danger');
                    add_comment_btn.disabled = false;
                    return;
                }

                // Sync with backend
                comments_count.textContent = result.comments_count;

                // Clean UI
                textArea.remove();
                cancel_btn.remove();
                add_comment_btn.remove();
                comment_btn.disabled = false;

            }
            catch(error) {
                show_alert('Failed to add comment', 'danger');
                console.error(`Error when adding the comment: ${error}`);
            };
            add_comment_btn.disabled = false;            
        });
    });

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
