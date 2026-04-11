import {openModal, closeModal, create_post, updateAvatarPreview} from './index.js';
import {follow_user} from './profile.js';

document.addEventListener('DOMContentLoaded', () => {

    const floatingBtn = document.querySelector('#floating-create-btn');
    
    if (floatingBtn) {
    
        floatingBtn.addEventListener('click', () => {
            const page = document.body.dataset.page;

            // If already at top → don't open modal
            if (page === 'index' && window.scrollY < 150) {

                window.scrollTo({ top: 0, behavior: 'smooth' });

                document.querySelector(".new-post-text").focus();
                
                // Set a Temporary border color
                const createPostDiv = document.querySelector(".create-post");
                createPostDiv.classList.add("active-border");

                setTimeout(() => {
                createPostDiv.classList.remove("active-border") // Reverts to original CSS
                }, 1000);
                return; 
            };

            openModal({
                content: (container) => {
                    create_post(container, page);
                    const modal_content = document.querySelector('.modal-content');
                    modal_content.style.background = '#ffffff9e';
                }
                
            });
        });
    }

    const modal = document.querySelector('#app-modal');
    const closeBtn = document.querySelector('#modal-close');    
    closeBtn.addEventListener('click', closeModal);

    // click outside to Close
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Close Content Actions Menu
    document.addEventListener('click', () => {
        document.querySelectorAll('.dropdown-menu').forEach(menu => {
            menu.classList.add('hidden');
        });
    });

    users_panel();
});

async function users_panel() {
    const page = document.body.dataset.page;
    const usersPanelArea = document.querySelector('.users-panel');

    if (!usersPanelArea) return;

    usersPanelArea.innerHTML = '';

    const usersToFollow = document.createElement('div');
    usersToFollow.className = 'panel-section';

    const followingUsers = document.createElement('div');
    followingUsers.className = 'panel-section';

    usersToFollow.innerHTML = `<h6>Suggested</h6>`;
    followingUsers.innerHTML = `<h6>Following</h6>`;

    usersPanelArea.append(usersToFollow);

    if (page === 'following') {
        usersPanelArea.append(followingUsers);
    }

    try {
        const response = await fetch('/users');
        const results = await response.json();

        results.users_to_follow.forEach(user => {
            user_block(user, usersToFollow, true);
        });

        results.following_users.forEach(user => {
            user_block(user, followingUsers, false);
        });

    } catch(error) {
        console.error(error);
    }
}

// Helper
function user_block(user, area, showFollowBtn = false) {

    const row = document.createElement('div');
    row.className = 'panel-user-row';

    const profile_link = document.createElement('a');
    profile_link.href = `/profile/${user.id}`;

    const avatarArea = document.createElement('div');
    avatarArea.className = 'photo-profile';

    updateAvatarPreview(
        user.username,
        user.photo,
        user.profile_color,
        avatarArea
    );

    const usernameArea = document.createElement('span');
    usernameArea.className = 'panel-user';
    usernameArea.textContent = user.username;

    profile_link.append(avatarArea, usernameArea);

    row.appendChild(profile_link);

    // Follow button
    if (showFollowBtn) {
        const btn = document.createElement('button');
        btn.className = 'btn btn-primary follow-small-btn';
        btn.dataset.following = 'false'; // default

        follow_user(btn, user.id, {
            updateCounts: () => {
                row.remove(); // remove from suggestions
            }
        });

        row.appendChild(btn);
    }

    area.appendChild(row);
}
