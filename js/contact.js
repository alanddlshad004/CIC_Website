document.addEventListener('DOMContentLoaded', () => {
    const toastType = localStorage.getItem('toast');
    if (toastType) {
        showToast(
            toastType === 'success'
                ? 'Your message has been sent successfully!'
                : 'Error sending your message. Try again.',
            toastType
        );
        localStorage.removeItem('toast');
    }
});

function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <p>${message}</p>
        <button class="close-toast">&times;</button>
    `;
    document.body.appendChild(toast);

    toast.querySelector('.close-toast').addEventListener('click', () => {
        toast.remove();
    });

    setTimeout(() => {
        toast.remove();
    }, 5000);
}
