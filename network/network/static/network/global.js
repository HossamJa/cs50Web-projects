import {openModal, closeModal, create_post} from './index.js';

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

});