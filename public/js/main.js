document.addEventListener('DOMContentLoaded', () => {
    // Image Preview
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('image-preview');

    if (imageInput && imagePreview) {
        imageInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    imagePreview.src = e.target.result;
                    imagePreview.style.display = 'block';
                }
                reader.readAsDataURL(file);
            } else {
                imagePreview.src = '';
                imagePreview.style.display = 'none';
            }
        });
    }

    // AJAX Like Handler
    const likeForms = document.querySelectorAll('.like-form');
    likeForms.forEach(form => {
        form.addEventListener('submit', async (e) => {
            e.preventDefault(); // Stop normal redirection breaking experience
            const url = form.getAttribute('action');
            try {
                const res = await fetch(url, { 
                    method: 'POST',
                    headers: { 'Accept': 'application/json' }
                });
                if(res.ok) {
                    const data = await res.json();
                    const countSpan = form.querySelector('.like-count');
                    if(countSpan) {
                        countSpan.textContent = data.likes; // Update dynamically
                    }
                    const icon = form.querySelector('.fa-heart');
                    if(icon) {
                        icon.style.transform = 'scale(1.4)';
                        setTimeout(() => icon.style.transform = 'scale(1)', 200);
                    }
                }
            } catch(e) {
                console.error("Liking failed:", e);
            }
        });
    });
});
