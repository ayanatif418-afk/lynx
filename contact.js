// ===== CONTACT FORM HANDLER =====

document.addEventListener('DOMContentLoaded', () => {
  initContactForm();
});

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', handleContactSubmit);
}

async function handleContactSubmit(e) {
  e.preventDefault();
  
  const formData = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: document.getElementById('email').value,
    phone: document.getElementById('phone').value,
    subject: document.getElementById('subject').value,
    message: document.getElementById('message').value,
    timestamp: new Date().toISOString()
  };

  // Show loading state
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = 'Sending...';
  submitBtn.disabled = true;

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Store in localStorage (in production, send to backend)
    const contacts = JSON.parse(localStorage.getItem('lynxContacts') || '[]');
    contacts.push(formData);
    localStorage.setItem('lynxContacts', JSON.stringify(contacts));

    // Show success message
    document.querySelector('.contact-form-wrapper').style.display = 'none';
    const successEl = document.getElementById('formSuccess');
    successEl.style.display = 'block';
    successEl.style.animation = 'fadeInUp 0.5s ease';

    // Reset form
    e.target.reset();

    // Optional: Send WhatsApp notification
    // sendWhatsAppNotification(formData);

  } catch (error) {
    alert('There was an error sending your message. Please try again.');
    console.error('Contact form error:', error);
  } finally {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
}

function sendWhatsAppNotification(data) {
  const message = encodeURIComponent(
    `New Contact Form Submission:\n\n` +
    `Name: ${data.firstName} ${data.lastName}\n` +
    `Email: ${data.email}\n` +
    `Phone: ${data.phone || 'Not provided'}\n` +
    `Subject: ${data.subject}\n\n` +
    `Message:\n${data.message}`
  );
  
  // This would notify admin
  // window.open(`https://wa.me/YOUR_ADMIN_NUMBER?text=${message}`, '_blank');
}