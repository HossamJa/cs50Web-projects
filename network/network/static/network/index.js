document.addEventListener('DOMContentLoaded', function() {
    const post_form = document.querySelector("#post-form")
    if (post_form) {
        post_form.addEventListener('submit', (event) => {
            event.preventDefault();
            create_post();
        });
    };

    const page = document.body.dataset.page;

    if (page === 'index') {
        load_posts('index');
    };

    const following_page = document.querySelector('#following');
    if (following_page) {
        following_page.addEventListener('click', () => {
            const new_post_area =document.querySelector('.new-post');
            if (new_post_area){
               new_post_area.style.display = 'none';
            }
            load_posts('following');
        });
    };
});

async function create_post() {
    const btn = document.querySelector('#post-form button');
    btn.disabled = true;

    const textarea = document.querySelector('#post-text');
    const post_text = textarea.value;

    // get the csrftoken from django template
    const csrftoken = document.querySelector('[name=csrfmiddlewaretoken]').value;
    
    try {
        const response = await fetch('/create_post', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                 'X-CSRFToken': csrftoken,
            },
            credentials: 'same-origin',
            body: JSON.stringify({post_text})
        });

        const result = await response.json();

        if (result.error) {
            show_alert(result.error, 'danger');
        }
        else {
            show_alert(result.message, 'success');
            // clearing the post form
            textarea.value = "";
            load_posts('index')
        }
    }
    catch (error) {
        console.error(error);
        show_alert('Something went wrong!', 'danger');
    }

    btn.disabled = false;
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

            card.innerHTML = `
                <div class="post-meta">
                    <a href="/profile/${post.user_id}">
                        <span class="post-user">${post.user}</span>
                    </a>
                    <span class="post-date">${post.created_at}</span>
                </div>
                <div class="post-content">
                    <p class="post-text"></p>
                </div>
                <div class="post-reacts">
                    <span class="comments-count">💬 ${post.comments_count}</span>
                    <span class="likes-count">❤ ${post.likes_count}</span>
                </div>
            `;

            card.querySelector('.post-text').textContent = post.body_text;

            fragment.appendChild(card);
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
