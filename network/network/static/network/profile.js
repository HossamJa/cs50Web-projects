import {load_posts, show_alert, updateAvatarPreview} from './index.js';
import {APP} from './index.js';

const PROFILE = JSON.parse(document.getElementById('user-data').textContent);

document.addEventListener('DOMContentLoaded', function () {
    // Follow/Unfollow logic
    follow();

    // Photo Profile loading logic
    const photo_area = document.querySelector('.photo-profile');
    updateAvatarPreview(PROFILE.username, PROFILE.photo_url, PROFILE.profile_color, photo_area);

    const edit_profile_btn = document.querySelector('#edit-profile');
    if (edit_profile_btn) {
        edit_profile_btn.addEventListener('click', () => edit_profile());
    }
});


function edit_profile(){
    const profile_page = document.querySelector('#profile-page');
    
    const profile_content = document.querySelector('#profile-content');
    // Hide the profile content
    profile_content.style.display = 'none';

    const edit_section = document.createElement('div');
    edit_section.id = 'profile-edit';

    // Photo
    // Avatar container
    const avatar_container = document.createElement('div');
    avatar_container.className = 'avatar-container';

    // Hidden file input
    const photo_input = document.createElement('input');
    photo_input.type = 'file';
    photo_input.accept = 'image/*';
    photo_input.style.display = 'none';

    // Visible avatar preview
    const avatar_preview = document.createElement('div');
    avatar_preview.className = 'avatar-preview';

    // Initial state (current profile)
    updateAvatarPreview(PROFILE.username, PROFILE.photo_url, PROFILE.profile_color, avatar_preview);

    // Click avatar → open file picker
    avatar_preview.addEventListener('click', () => photo_input.click());

    // When user selects image
    photo_input.addEventListener('change', (e) => {
        const file = e.target.files[0];

        if (file) {
            const previewUrl = URL.createObjectURL(file);

            avatar_preview.innerHTML = '';
            const img = document.createElement('img');
            img.src = previewUrl;
            img.className = 'avatar-img';

            avatar_preview.appendChild(img);
        }
    });

    avatar_container.append(photo_input, avatar_preview);
    edit_section.appendChild(createField("Profile Photo", avatar_container));

    // Profile color
    const color_input = document.createElement('input');
    color_input.type = 'color';
    color_input.value = PROFILE.profile_color;

    color_input.addEventListener('input', () => {
        if (!photo_input.files[0]) {
            updateAvatarPreview(
                username_input.value || PROFILE.username,
                null,
                color_input.value,
                avatar_preview
            );
        }
    });

    edit_section.appendChild(createField("Profile Color", color_input));


    // Username
    const username_input = document.createElement('input');
    username_input.type = 'text';
    username_input.placeholder = 'Enter New Username';
    username_input.className = 'username-input';
    username_input.value = PROFILE.username;

    username_input.addEventListener('input', () => {
        if (!photo_input.files[0]) {
            updateAvatarPreview(
                username_input.value,
                null,
                color_input.value,
                avatar_preview
            );
        }
    });
    edit_section.appendChild(createField("Username", username_input));

    // Email 
    const email_input = document.createElement('input');
    email_input.type = 'email';
    email_input.placeholder = 'Enter New Email Adress';
    email_input.className = 'email-input';
    email_input.value = PROFILE.email;

    edit_section.appendChild(createField("Email", email_input));

    // Change Password
    const change_pass_btn = document.createElement('button');
    change_pass_btn.textContent = 'Change Password';
    edit_section.appendChild(change_pass_btn);

    // Password Inputs
    let old_password, new_password, confirm_password;

    change_pass_btn.addEventListener('click', () => {
        const existing_section = document.querySelector('.change-password');

        if (existing_section) {
            
            existing_section.remove();
            change_pass_btn.textContent = 'Change Password';
            
            } else {
            const change_pass_section = document.createElement('div');
            change_pass_section.className = 'change-password';

            old_password = document.createElement('input');
            old_password.type = 'password';
            old_password.placeholder = 'Old Password';
            old_password.className = 'old-password';

            new_password = document.createElement('input');
            new_password.type = 'password';
            new_password.placeholder = 'New Password';
            new_password.className = 'new-password';

            confirm_password = document.createElement('input');
            confirm_password.type = 'password';
            confirm_password.placeholder = 'Confirm Password';
            confirm_password.className = 'confirm-password';

            change_pass_section.append(
                createField('Old Password', old_password),
                createField('New Password', new_password),
                createField('Confirm Password', confirm_password)
            );
            change_pass_btn.after(change_pass_section);

            change_pass_btn.textContent = 'Cancel Changing Password';
        }
    });

    // Save
    const save_btn = document.createElement('button');
    save_btn.textContent = 'Save';
    save_btn.className = 'save-btn';

    save_btn.addEventListener('click', async () => {

        save_btn.textContent = 'Saving...';
        save_btn.disabled = true;

        const formData = new FormData();

        if (photo_input.files[0]) {
            formData.append('photo', photo_input.files[0]);
        }
        formData.append('color', color_input.value)

        // Check if changes are valid and not empty
        if (username_input.value.trim().length == 0 || email_input.value.trim().length == 0 ) {
            show_alert('Please fill all the fields.', 'danger')
            return;
        };

        formData.append('username', username_input.value);
        formData.append('email', email_input.value);

        if (document.querySelector('.change-password')){
            if(old_password.value.length == 0 || new_password.value.length == 0 || confirm_password.value.length == 0){
                show_alert('Please fill all the fields.', 'danger')
                return;
            };
            formData.append('old_password', old_password.value);
            formData.append('new_password', new_password.value);
            formData.append('confirm_password', confirm_password.value);
        };

        // Save changes via `edit_profile/${APP.userId}`
        try{
            const response = await fetch(`/edit_profile/${APP.userId}`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': APP.csrf
                },
                body: formData
            });

            const result = await response.json();
            if (result.error) {
                show_alert(result.error, 'danger');
                save_btn.textContent = 'Save';
                save_btn.disabled = false;
                return;
            }

            show_alert("Profile Saved Successfuly", 'success');
            location.reload();
            return; 
        }
        catch(error) {
            console.log(error);
            show_alert('Somthing went wrong', 'danger');
        }

        save_btn.textContent = 'Save';
        save_btn.disabled = false;
    });

    // Cancel
    const cancel_btn = document.createElement('button');
    cancel_btn.textContent = 'Cancel';
    cancel_btn.className = 'cancel-btn';

    cancel_btn.addEventListener('click', () => {
        edit_section.remove();
        profile_content.style.display = 'block';
    });

    edit_section.append(cancel_btn, save_btn);
    profile_page.appendChild(edit_section);
}

function follow() {
    load_posts('profile', 1, PROFILE.id);
    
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
}

// Helper

function createField(labelText, inputElement) {
    const wrapper = document.createElement('div');
    wrapper.className = 'form-group';

    const label = document.createElement('label');
    label.textContent = labelText;

    wrapper.append(label, inputElement);
    return wrapper;
}