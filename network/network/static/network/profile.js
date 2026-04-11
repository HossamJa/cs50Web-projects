import {APP, PROFILE, load_posts, show_alert, updateAvatarPreview, handleImagePreview} from './index.js';

document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.dataset.page;
    if (page === 'profile') {
        // load the posts of this profile
        load_posts('profile', 1, PROFILE.id);
        
        // Follow/Unfollow logic
        const follow_btn = document.querySelector('#follow-btn');

        if (follow_btn) {
            follow_user(follow_btn, follow_btn.dataset.userId, {
                updateCounts: (data) => {
                    document.querySelector('#followers-count').textContent = data.followers_count;
                }
            });
        }

        build_profile(); 
    }
});

function build_profile() {
    // Set the profile color
    document.querySelector('.profile-header').style.background = `${PROFILE.profile_color}30`;
    
    // Photo Profile loading logic
    const photo_area = document.querySelector('.photo-profile');
    updateAvatarPreview(PROFILE.username, PROFILE.photo_url, PROFILE.profile_color, photo_area);
    
    const profile_content = document.querySelector('#profile-content');

    const alertArea = document.createElement('div');
    alertArea.id = 'alert-container';

    profile_content.prepend(alertArea);

    const edit_profile_btn = document.querySelector('#edit-profile-btn');
    if (edit_profile_btn) {

        edit_profile_btn.addEventListener('click', () => {
            // removing the alert area from the content section
            alertArea.remove();
            edit_profile(profile_content);
        });
    }
}

function edit_profile(profile_content){

    // Hide the floating button
    const floatingBtn = document.querySelector('#floating-create-btn');
    floatingBtn.style.display = 'none';

    const profile_page = document.querySelector('#profile-page');
    
    // Hide the profile content
    profile_content.style.display = 'none';

    const edit_section = document.createElement('div');
    edit_section.id = 'profile-edit';

    // adding the alert area to this section
    const alertArea = document.createElement('div');
    alertArea.id = 'alert-container';

    edit_section.appendChild(alertArea);

    // Photo Profile section
    const avatarSection = document.createElement('div');
    avatarSection.className = 'avatar-section';

    edit_section.appendChild(avatarSection);

    // Avatar container
    const avatar_container = document.createElement('div');
    avatar_container.className = 'avatar-container';
    avatar_container.title = 'Upload a Photo profile';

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
    handleImagePreview(photo_input, avatar_preview, 'avatar-img')

    avatar_container.append(photo_input, avatar_preview);
    avatarSection.appendChild(createField("Profile Photo", avatar_container));

    // Profile color
    const color_picker = document.createElement('div');
    color_picker.className = 'color-picker';
    

    const color_input = document.createElement('input');
    color_input.type = 'color';
    color_input.id = 'profile-color';
    color_input.title = 'Pick a Color for Porfile Avatar'
    color_input.value = PROFILE.profile_color;

    color_picker.appendChild(color_input);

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

    avatarSection.appendChild(createField("Profile Color", color_picker));

    // Username
    const username_input = document.createElement('input');
    username_input.type = 'text';
    username_input.placeholder = 'Enter New Username';
    username_input.maxLength = 64;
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

    // Bio section
    const bioInput = document.createElement('textarea');
    bioInput.className = 'bio-text';
    bioInput.placeholder = 'Tell a hint about yourself 😀';
    bioInput.maxLength = 300;
    bioInput.value = PROFILE.bio;

    edit_section.appendChild(createField("Bio", bioInput));
    const bioCounter = document.createElement('div');
    bioCounter.className = 'bio-counter';
    bioCounter.textContent = `${bioInput.value.length} / 300`;
    edit_section.appendChild(bioCounter);

    bioInput.addEventListener('input', () => {
    bioCounter.textContent = `${bioInput.value.length} / 300`;
    });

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
    change_pass_btn.className = "btn btn-outline-secondary btn-sm toggle-password";
    change_pass_btn.style.border = "2px solid #2d3c4b";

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
            save_btn.textContent = 'Save';
            save_btn.disabled = false;            
            return;
        };

        formData.append('username', username_input.value);
        formData.append('bio', bioInput.value);
        formData.append('email', email_input.value);

        if (document.querySelector('.change-password')){
            if(old_password.value.length == 0 || new_password.value.length == 0 || confirm_password.value.length == 0){
                show_alert('Please fill all the fields.', 'danger')
                save_btn.textContent = 'Save';
                save_btn.disabled = false;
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
            console.error(error);
            show_alert('Somthing went wrong', 'danger');
            save_btn.textContent = 'Save';
            save_btn.disabled = false;
        }
    });

    // Cancel
    const cancel_btn = document.createElement('button');
    cancel_btn.textContent = 'Cancel';
    cancel_btn.className = 'cancel-btn';

    cancel_btn.addEventListener('click', () => {
        edit_section.remove();
        profile_content.style.display = 'block';
        floatingBtn.style.display = '';
    });

    const form_actions = document.createElement('div');
    form_actions.className = 'form-actions';
    form_actions.append(cancel_btn, save_btn);

    edit_section.appendChild(form_actions);

    // Dlelete Account
    const deleteAccount = document.createElement('div');
    deleteAccount.className = 'deleteAccount-section';

    const deleteAccountBtn = document.createElement('button');
    deleteAccountBtn.className = 'btn delete-account btn-danger';
    deleteAccountBtn.textContent = 'Delete My Account';
    deleteAccountBtn.style.padding = '2px 6px 2px 6px';
    deleteAccount.appendChild(deleteAccountBtn);
    
    edit_section.appendChild(deleteAccount);

    delete_account(deleteAccountBtn)

    profile_page.appendChild(edit_section);
}

export function follow_user(btn, userId, options = {}) {

    let isFollowing = btn.dataset.following === 'true';

    // Optional config
    const {
        updateCounts = null // function (optional)
    } = options;

    updateButton();

    btn.addEventListener('click', async () => {

        btn.disabled = true;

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
                btn.dataset.following = isFollowing;

                updateButton();

                if (updateCounts) {
                    updateCounts(data);
                }
            }

        } catch (error) {
            console.error(error);
            show_alert('Something went wrong', 'danger');
        }

        btn.disabled = false;
    });

    // Hover effects
    btn.addEventListener('mouseenter', () => {
        if (isFollowing) {
            btn.textContent = 'Unfollow';
            btn.classList.replace('btn-light', 'btn-danger');
        }
    });

    btn.addEventListener('mouseleave', () => {
        if (isFollowing) {
            btn.textContent = 'Following';
            btn.classList.replace('btn-danger', 'btn-light');
        }
    });

    function updateButton() {
        btn.classList.remove('btn-primary', 'btn-danger', 'btn-light');

        if (isFollowing) {
            btn.textContent = 'Following';
            btn.classList.add('btn-light');
        } else {
            btn.textContent = 'Follow';
            btn.classList.add('btn-primary');
        }
    }
}

function delete_account(deleteBtn){
    deleteBtn.addEventListener('click', async () => {

        const { value: password } = await Swal.fire({
            title: 'Confirm Account Deletion',
            text: 'Please enter your password to confirm you want to delete your account. This action cannot be undone.',
            input: 'password',
            inputLabel: 'Password',
            inputPlaceholder: 'Enter your password',
            inputAttributes: {
                autocapitalize: "off",
                autocorrect: "off"
            },
            showCancelButton: true,
            confirmButtonText: 'Delete My Account',
            confirmButtonColor: '#d33',
            inputValidator: (value) => {
                if (!value) {
                    return 'You need to enter your password!';
                }
            }
        });

        if (password) {
            Swal.fire({
                title: 'Deleting...',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            try {
                const response = await fetch(`/delete_account`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': APP.csrf
                    },
                    body: JSON.stringify({ password: password })
                });

                const result = await response.json();

                if (result.error) {
                    await Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: result.error
                    });
                    return;
                }

                await Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'Your account has been deleted.'
                });

                window.location.replace("/login");

            } catch (error) {
                await Swal.fire({
                    icon: 'error',
                    title: 'Something went wrong',
                    text: 'Failed to delete account. Please try again.'
                });

                console.error(error);
            }

        } else {
            show_alert(`Account deletion canceled.`, 'info');
        }
    });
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
