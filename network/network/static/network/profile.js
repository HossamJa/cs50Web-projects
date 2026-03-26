import {load_posts, show_alert} from './index.js';

document.addEventListener('DOMContentLoaded', function () {
    const user_id = document.querySelector('#profile').dataset.userId;
    load_posts('profile', 1, user_id);

    const follow_btn = document.querySelector('#follow-btn');
    
    if (!follow_btn) return;
    
    let isFollowing = follow_btn.dataset.following === 'true';
    const userId = follow_btn.dataset.userId;

    updateButton();

    follow_btn.addEventListener('click', async () => {

        follow_btn.disabled = true;

        try {
            const response = await fetch(`/follow/${userId}`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]').value
                }
            });

            const data = await response.json();

            if (data.error) {
                show_alert(data.error, 'danger');
            } else {
                isFollowing = data.following;
                updateButton();
                updateCounts(data);
            }

        } catch (error) {
            console.error(error);
            show_alert('Something went wrong', 'danger');
        }

        follow_btn.disabled = false;
    });

    function updateButton() {
        follow_btn.textContent = isFollowing ? 'Unfollow' : 'Follow';
        follow_btn.classList.toggle('btn-danger', isFollowing);
        follow_btn.classList.toggle('btn-primary', !isFollowing);
    }

    function updateCounts(data) {
        document.querySelector('#followers-count').textContent = `${data.followers_count} Followers`;
    }
});