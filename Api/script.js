const postData = "https://margsatyajeevan.com/wp-json/wp/v2/posts/"
const postContainer = document.getElementById('postContainer');

// Helper function to strip HTML tags
function stripHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

// Helper function to get featured image
function getFeaturedImage(post) {
  if (post._embedded && post._embedded['wp:featuredmedia'] && post._embedded['wp:featuredmedia'][0]) {
    return post._embedded['wp:featuredmedia'][0].source_url;
  }
  return 'https://via.placeholder.com/400x250?text=No+Image';
}

// Function to handle play button click
function playPost(postUrl) {
  window.open(postUrl, '_blank');
}

// Function to handle download button click
function downloadPost(postUrl, postTitle) {
  // Create a temporary link element
  const link = document.createElement('a');
  link.href = postUrl;
  link.download = postTitle || 'post';
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

fetch(postData + '?_embed')
  .then((response) => response.json())
  .then((posts) => {
    console.log(posts);
    
    // Check if posts array is empty
    if (!posts || posts.length === 0) {
      postContainer.innerHTML = `<p class="loading">No posts found.</p>`;
      return;
    }
    
    // Display all posts as cards
    postContainer.innerHTML = posts.map((post, index) => {
      const featuredClass = index === 0 ? 'featured' : '';
      const thumbnail = getFeaturedImage(post);
      const excerpt = stripHtml(post.excerpt.rendered).substring(0, 200) + '...';
      const date = new Date(post.date).toLocaleDateString('hi-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      const postTitle = stripHtml(post.title.rendered);
      
      return `
        <article class="post-card ${featuredClass}">
          <img src="${thumbnail}" alt="${postTitle}" class="post-thumbnail">
          <div class="post-body">
            <div class="post-date">${date}</div>
            <h2 class="post-title">${post.title.rendered}</h2>
            <div class="post-excerpt">${excerpt}</div>
            <div class="post-footer">
              <button class="read-more-btn" onclick="window.open('${post.link}', '_blank')">
                पूरा
              </button>
              <div class="post-actions">
                <button class="action-btn" title="Play" onclick="playPost('${post.link}')">
                  <i class="fas fa-play"></i>
                </button>
                <button class="action-btn" title="Download" onclick="downloadPost('${post.link}', '${postTitle.replace(/'/g, "\\'")}')">
                  <i class="fas fa-download"></i>
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  })
  .catch((error) => {
    console.error('Error fetching post:', error);
    postContainer.innerHTML = `<p class="error">Failed to load post data. Please try again later.</p>`;
  });
