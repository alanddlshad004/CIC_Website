const items = document.querySelectorAll('.slider .list .item');
const thumbnails = document.querySelectorAll('.thumbnail .item');
const nextButton = document.getElementById('next');
const prevButton = document.getElementById('prev');

let itemActive = 0;
let autoSlideInterval;

// Helper function to update the active slide and thumbnail
function updateActiveSlide(newIndex) {
   items[itemActive].classList.remove('active');
   thumbnails[itemActive].classList.remove('active');

   itemActive = newIndex;

   items[itemActive].classList.add('active');
   thumbnails[itemActive].classList.add('active');
   scrollThumbnailIntoView();
}

// Show next or previous item
function showSlide(direction) {
   const newIndex = (itemActive + direction + items.length) % items.length;
   updateActiveSlide(newIndex);
   restartAutoSlide();
}

// Scroll active thumbnail into view if out of viewport (horizontal scroll only)
function scrollThumbnailIntoView() {
   const thumbnailActive = thumbnails[itemActive];
   const rect = thumbnailActive.getBoundingClientRect();
   const thumbnailContainer = document.querySelector('.thumbnail');

   if (rect.left < 0 || rect.right > window.innerWidth) {
      thumbnailContainer.scrollBy({
         left: rect.left - thumbnailContainer.getBoundingClientRect().left,
         behavior: 'smooth'
      });
   }
}

// Restart auto-slide interval
function restartAutoSlide() {
   clearInterval(autoSlideInterval);
   autoSlideInterval = setInterval(() => showSlide(1), 5000);
}

// Initialize event listeners
nextButton.addEventListener('click', () => showSlide(1));
prevButton.addEventListener('click', () => showSlide(-1));
thumbnails.forEach((thumbnail, index) => {
   thumbnail.addEventListener('click', () => {
      if (itemActive !== index) {
         updateActiveSlide(index);
         restartAutoSlide();
      }
   });
});

// Start auto-slide on page load
restartAutoSlide();