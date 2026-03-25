document.addEventListener('DOMContentLoaded', function() {
    document.querySelector("#post-form").addEventListener('submit', (event) => {
        event.preventDefault();
        create_post();
    });
});

async function create_post() {
    const btn = document.querySelector('#post-form button');
    btn.disabled = true;

    const textarea = document.querySelector('#post-text');
    post_text = textarea.value;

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
        }
    }
    catch (error) {
        console.error(error);
        show_alert('Something went wrong!', 'danger');
    }

    btn.disabled = false;
}


function show_alert(message, type = 'success') {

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