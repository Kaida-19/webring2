document.addEventListener('DOMContentLoaded', () => {
  const addContactBtn = document.getElementById('addContactBtn');
  const addContactForm = document.getElementById('addContactForm');
  const contactName = document.getElementById('contactName');
  const contactNumber = document.getElementById('contactNumber');
  const saveContactBtn = document.getElementById('saveContactBtn');
  const cancelContactBtn = document.getElementById('cancelContactBtn');
  const contactsList = document.getElementById('contactsList');

  function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
  }

  function updateUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      localStorage.setItem('users', JSON.stringify(users));
    }
  }

  function displayContacts() {
    const user = getCurrentUser();
    contactsList.innerHTML = '';

    if (!user.contacts || user.contacts.length === 0) {
      contactsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">👥</div>
          <div class="empty-state-text">No contacts yet. Add your first contact!</div>
        </div>
      `;
      return;
    }

    const sortedContacts = [...user.contacts].sort((a, b) => 
      a.name.localeCompare(b.name)
    );

    sortedContacts.forEach(contact => {
      const contactItem = document.createElement('div');
      contactItem.className = 'contact-item';
      
      contactItem.innerHTML = `
        <div class="contact-info">
          <h4>${contact.name}</h4>
          <div class="contact-number">${contact.number}</div>
        </div>
        <button class="contact-call-btn" data-number="${contact.number}">Call</button>
      `;
      
      contactsList.appendChild(contactItem);
    });

    document.querySelectorAll('.contact-call-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const number = e.target.getAttribute('data-number');
        initiateCallFromContact(number);
      });
    });
  }

  function initiateCallFromContact(number) {
    const navButtons = document.querySelectorAll('.nav-btn');
    const callingSection = document.getElementById('callingSection');
    const phoneNumberInput = document.getElementById('phoneNumberInput');
    
    navButtons.forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    
    callingSection.classList.add('active');
    document.querySelector('[data-section="calling"]').classList.add('active');
    document.getElementById('pageTitle').textContent = 'Make a Call';
    
    phoneNumberInput.value = number;
  }

  addContactBtn.addEventListener('click', () => {
    addContactForm.classList.remove('hidden');
    contactName.focus();
  });

  cancelContactBtn.addEventListener('click', () => {
    addContactForm.classList.add('hidden');
    contactName.value = '';
    contactNumber.value = '';
  });

  saveContactBtn.addEventListener('click', () => {
    const name = contactName.value.trim();
    const number = contactNumber.value.trim();

    if (!name) {
      showNotification('Please enter a contact name');
      return;
    }

    if (!number) {
      showNotification('Please enter a phone number.');
      return;
    }

    if (number.length < 10) {
      showNotification('Please enter a valid phone number');
      return;
    }

    const user = getCurrentUser();
    
    if (!user.contacts) {
      user.contacts = [];
    }

    if (user.contacts.find(c => c.number === number)) {
      showNotification('This contact already exists');
      return;
    }

    const newContact = {
      id: Date.now().toString(),
      name: name,
      number: number,
      dateAdded: new Date().toISOString()
    };

    user.contacts.push(newContact);
    updateUser(user);

    contactName.value = '';
    contactNumber.value = '';
    addContactForm.classList.add('hidden');

    displayContacts();
    showNotification('Contact added successfully!');
  });

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.target.classList.contains('active')) {
        displayContacts();
      }
    });
  });

  const contactsSection = document.getElementById('contactsSection');
  if (contactsSection) {
    observer.observe(contactsSection, { attributes: true, attributeFilter: ['class'] });
    displayContacts();
  }
});

//show notification
function showNotification(message, duration = 4000) {
  const toast = document.getElementById("miNotification");
  const messageEl = document.getElementById("miToastMessage");

  if (!toast || !messageEl) return;

  messageEl.textContent = message;
  toast.classList.remove("hidden");
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.classList.add("hidden");
    }, 500); // Wait for transition
  }, duration);
}