const form = document.querySelector('form');
const resultArea = document.getElementById('resultArea');
const linkInput = document.getElementById('linkInput');

form.addEventListener('submit', async (e) => {
    e.preventDefault(); // This stops the page refresh!

    const formData = new FormData(form);
    const submitBtn = form.querySelector('button');
    submitBtn.innerText = "Securing...";
    submitBtn.disabled = true;

    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });

        const link = await response.text();
        
        // Show the hidden result area and put the link in the box
        linkInput.value = link;
        resultArea.style.display = 'block';
        
        submitBtn.innerText = "Secure Upload";
        submitBtn.disabled = false;
    } catch (err) {
        alert("Upload failed!");
        submitBtn.disabled = false;
    }
});

// New listener for the copy button
const copyBtn = document.getElementById('copyBtn');

copyBtn.addEventListener('click', () => {
    linkInput.select();
    linkInput.setSelectionRange(0, 99999); // For mobile devices

    try {
        // Modern way to copy to clipboard
        navigator.clipboard.writeText(linkInput.value);
        alert("Link copied to clipboard!");
    } catch (err) {
        // Fallback for older browsers
        document.execCommand('copy');
        alert("Link copied!");
    }
});