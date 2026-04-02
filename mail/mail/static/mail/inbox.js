document.addEventListener('DOMContentLoaded', function () {

  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', () => compose_email());

  document.querySelector('#compose-form').addEventListener('submit', send_email);

  load_mailbox('inbox');
});


// ===================== COMPOSE =====================

function compose_email(email = null) {

  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#email-content').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  const recipients = document.querySelector('#compose-recipients');
  const subject = document.querySelector('#compose-subject');
  const body = document.querySelector('#compose-body');

  recipients.value = '';
  subject.value = '';
  body.value = '';

  // Reply
  if (email !== null) {

    recipients.value = email.sender;

    subject.value = email.subject.toLowerCase().startsWith('re:')
      ? email.subject
      : `Re: ${email.subject}`;

    body.value =
    `On ${email.timestamp}, ${email.sender} wrote:

    ${email.body}

    `;
  }
}


// ===================== LOAD MAILBOX =====================

async function load_mailbox(mailbox) {

  const email_view = document.querySelector('#emails-view');
  email_view.style.display = 'block';
  document.querySelector('#compose-view').style.display = 'none';
  document.querySelector('#email-content').style.display = 'none';

  email_view.innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  const response = await fetch(`/emails/${mailbox}`);
  const emails = await response.json();

  if (emails.length === 0) {
    email_view.innerHTML += '<p>No Emails Yet.</p>';
    return;
  }

  emails.forEach(email => {

    const row = document.createElement('div');
    row.classList.add('mail-row');

    // read / unread style
    row.classList.add(email.read ? 'read' : 'unread');

    row.innerHTML = `
      <span class="sender">${email.sender}</span>
      <span class="subject">${email.subject}</span>
      <span class="date text-muted">${email.timestamp}</span>
    `;

    row.addEventListener('click', () => view_email(email.id, mailbox));

    email_view.appendChild(row);
  });
}


// ===================== VIEW EMAIL =====================

async function view_email(email_id, mailbox) {

  const response = await fetch(`/emails/${email_id}`);
  const email = await response.json();

  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';

  const email_content = document.querySelector('#email-content');
  email_content.style.display = 'block';

  email_content.innerHTML = `
    <div class="email-header d-flex justify-content-between align-items-start">
      
      <div>
        <h4 class="mb-2">${email.subject}</h4>
        <p class="mb-1"><strong>From:</strong> ${email.sender}</p>
        <p class="mb-1"><strong>To:</strong> ${email.recipients}</p>
        <p class="text-muted small">${email.timestamp}</p>
      </div>

      <div class="email-actions"></div>

    </div>

    <hr>

    <div class="email-body">
      <p>${email.body}</p>
    </div>

    <hr>

    <div class="email-footer"></div>
  `;

  // mark as read
  await fetch(`/emails/${email.id}`, {
    method: 'PUT',
    body: JSON.stringify({ read: true })
  });

  // archive / unarchive button 
  if (mailbox !== 'sent') {

    const archive_btn = document.createElement('button');

    archive_btn.className = 'btn btn-sm btn-outline-secondary archive-btn';
    archive_btn.innerHTML = email.archived ? "Unarchive" : "Archive";

    archive_btn.addEventListener('click', async () => {

      await fetch(`/emails/${email.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ archived: !email.archived })
      });

      load_mailbox('inbox');
    });

    document.querySelector('.email-actions').appendChild(archive_btn);
  };

  // reply button
  const reply_btn = document.createElement('button');

  reply_btn.className = 'btn btn-primary reply-btn';
  reply_btn.innerHTML = 'Reply';

  reply_btn.addEventListener('click', () => compose_email(email));

  document.querySelector('.email-footer').appendChild(reply_btn);
}


// ===================== SEND EMAIL =====================

async function send_email(event) {

  event.preventDefault();

  const recipients = document.querySelector('#compose-recipients').value;
  const subject = document.querySelector('#compose-subject').value;
  const body = document.querySelector('#compose-body').value;

  try {
    const response = await fetch('/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ recipients, subject, body })
    });

    const result = await response.json();

    if (result.error) {
      show_alert(result.error, 'danger');
    } else {
      show_alert('Email sent successfully!', 'success');
      load_mailbox('sent');
    }

  } catch (error) {
    show_alert('Something went wrong!', 'danger');
  }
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
