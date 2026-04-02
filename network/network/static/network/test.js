async function load_content(content_type, url) {

    // to make plurel a singular .e.g posts -> post
    const tag = content_type.slice(0, -1);

    const content_area = document.querySelector(`.${content_type}_area`);
    content_area.innerHTML = ''; // clear old content

    try {

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch ${content_type}`);
        };

        const data = await response.json();
        const contentList = data[content_type];

        if (contentList.length === 0) {
            content_area.innerHTML = `<p class="text-muted">No ${content_type} yet.</p>`;
            return;
        };

        const fragment = document.createDocumentFragment();

        contentList.forEach(content => {
            const card = document.createElement('div');
            card.className = `${tag}-card`;

            // Content Meta Data
            const content_meta = document.createElement('div');
            content_meta.className = `${tag}-meta`;
            
            content_meta.innerHTML = `
                <a href="/profile/${content.user_id}">
                    <span class="${tag}-user">${content.user}</span>
                </a>
                <span class="${tag}-date">${content.created_at}</span>
            `;

            card.appendChild(content_meta);

            // Edit Button
            if (content.user_id == APP.userId) {
                const edit_btn = document.createElement('button');
                edit_btn.className = 'edit-btn btn btn-sm btn-outline-secondary';
                edit_btn.textContent = 'Edit';

                content_meta.appendChild(edit_btn);

                edit_content(edit_btn, card, content.id);
            };

            // Content Text
            const content_text = document.createElement('div');
            content_text.className = 'content-text';
            
            const text = document.createElement('p');
            text.className = `${tag}-text`;
            text.textContent = content.body_text;
            
            content_text.appendChild(text);

            card.appendChild(content_text);
            
            // Content Reactions
            const content_reacts = document.createElement('div');
            content_reacts.className = `${tag}-reacts d-flex align-items-center mt-2`;

            // --- Like Section ---
            const like_btn = document.createElement('button');
            like_btn.className = 'btn btn-link p-1 border-0';
            like_btn.innerHTML = content.liked
            ? '<i class="bi bi-heart-fill text-danger"></i>'
            : '<i class="bi bi-heart"></i>';

            const likes_count = document.createElement('span');
            likes_count.className = 'likes-count small fw-bold';
            likes_count.textContent = `${content.likes_count}`;

            // --- Reply Section ---
            const reply_btn = document.createElement('button');
            reply_btn.className = 'btn btn-link text-primary p-1 ml-2'; 
            reply_btn.innerHTML = '<i class="bi bi-chat"></i>';

            const replies_count = document.createElement('span');
            replies_count.className = 'replies-count small fw-bold';
            replies_count.textContent = `${content.replies_count}`;
            
            // Like logic
            like_content(like_btn, likes_count, content);
            
            // Reply logic
            add_reply(tag, reply_btn, replies_count, card, content.id);

            // Append all the elements in order
            content_reacts.append(like_btn, likes_count, reply_btn, replies_count);

            card.appendChild(content_reacts);
            fragment.appendChild(card);
            
            // Double-click the content to like
            content_text.addEventListener('dblclick', () => like_btn.click());
        });


        content_area.appendChild(fragment);

        // ================= Pagination UI =================
        const pagination = document.createElement('div');
        pagination.className = 'pagination-controls mt-3';

        if (data.has_previous) {
            const prev = document.createElement('button');
            prev.textContent = 'Previous';
            prev.onclick = () => load_content(page, page_number - 1, user_id);
            pagination.appendChild(prev);
        }

        if (data.has_next) {
            const next = document.createElement('button');
            next.textContent = 'Next';
            next.onclick = () => load_content(page, page_number + 1, user_id);
            pagination.appendChild(next);
        }

        content_area.appendChild(pagination);
    }
    catch (error){
        console.error(error);
        content_area.innerHTML = `<p class="text-danger">Error loading ${content_type}.</p>`;
    };
}

function edit_content(tag, edit_btn, card, content_id) {

    edit_btn.addEventListener('click', () => {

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
                    body: JSON.stringify({content_text: new_text})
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
    });
}

function like_content(tag, like_btn, likes_count, content) {

    let isLiked = content.liked;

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

function add_reply(comment_btn, comments_count, card, post_id, comment_id=null) {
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
            add_reply_btn.disabled = event.target.value === '' ? true : false;
        });
        
        // Cancel button 
        const cancel_btn = document.createElement('button');
        cancel_btn.className = 'btn btn-danger btn-sm mt-2';
        cancel_btn.textContent = 'Cancel';
        
        textArea.after(cancel_btn);

        cancel_btn.addEventListener('click', () => {
            textArea.remove();
            add_reply_btn.remove();
            cancel_btn.remove();
            comment_btn.disabled = false;
        });

        const add_reply_btn = document.createElement('button');
        add_reply_btn.className = 'btn btn-primary'
        add_reply_btn.textContent = 'Add Comment';
        add_reply_btn.disabled = true; // disable it untill there's input

        cancel_btn.after(add_reply_btn);

        add_reply_btn.addEventListener('click', async () => {
            // disable the save button while saving
            add_reply_btn.disabled = true;

            const reply_text = textArea.value;
            
            // Trim input
            if (!reply_text.trim()) {
                show_alert('Comment cannot be empty', 'danger');
                return;
            }
            
            try {
                const response = await fetch(`/comment/${post_id}`, {
                    method: 'POST',
                    body: JSON.stringify({
                        body_text: reply_text,
                        parent_id: comment_id // null for top-level comment
                    })
                });

                const result = await response.json();

                if (result.error) {
                    show_alert(result.error, 'danger');
                    add_reply_btn.disabled = false;
                    return;
                }

                // Sync with backend
                comments_count.textContent = result.comments_count;

                // Clean UI
                textArea.remove();
                cancel_btn.remove();
                add_reply_btn.remove();
                comment_btn.disabled = false;

            }
            catch(error) {
                show_alert('Failed to add comment', 'danger');
                console.error(`Error when adding the comment: ${error}`);
            };
            add_reply_btn.disabled = false;
        });
    });
}
