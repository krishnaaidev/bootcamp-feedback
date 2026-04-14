document.getElementById('feedbackForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const form = e.target;
  const statusDiv = document.getElementById('formStatus');
  
  const requiredFields = ['takeaway'];
  for (let field of requiredFields) {
    const input = form.querySelector(`[name="${field}"]`);
    if (!input.value.trim()) {
      statusDiv.textContent = '❌ Please share your biggest takeaway — it helps us understand impact.';
      statusDiv.className = 'status-message error';
      input.focus();
      return;
    }
  }

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  const ratingFields = ['engagementLevel'];
  ratingFields.forEach(field => {
    if (data[field]) data[field] = parseInt(data[field], 10);
  });

  statusDiv.textContent = '⏳ Sending your feedback...';
  statusDiv.className = 'status-message';

  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    if (!response.ok) throw new Error('Submission failed');

    const result = await response.json();
    statusDiv.textContent = '✅ Thank you! Your feedback means a lot to us.';
    statusDiv.className = 'status-message success';
    form.reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (error) {
    console.error(error);
    statusDiv.textContent = '❌ Oops! Something went wrong. Please try again.';
    statusDiv.className = 'status-message error';
  }
});