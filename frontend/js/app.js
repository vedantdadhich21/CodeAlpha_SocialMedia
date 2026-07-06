const API_BASE = '/api';

async function apiRequest(method, endpoint, body = null, requireAuth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (requireAuth) {
    const token = localStorage.getItem('sm_token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

const api = {
  register: (d) => apiRequest('POST', '/auth/register', d, false),
  login: (d) => apiRequest('POST', '/auth/login', d, false),
  getFeed: () => apiRequest('GET', '/posts/feed'),
  getExplore: (viewerId) => apiRequest('GET', `/posts/explore${viewerId ? '?viewer_id=' + viewerId : ''}`, null, false),
  createPost: (d) => apiRequest('POST', '/posts', d),
  deletePost: (id) => apiRequest('DELETE', `/posts/${id}`),
  likePost: (id) => apiRequest('POST', `/posts/${id}/like`),
  addComment: (id, content) => apiRequest('POST', `/posts/${id}/comments`, { content }),
  deleteComment: (postId, commentId) => apiRequest('DELETE', `/posts/${postId}/comments/${commentId}`),
  getProfile: (username) => apiRequest('GET', `/users/${username}`, null, false),
  getUserPosts: (username, viewerId) => apiRequest('GET', `/users/${username}/posts${viewerId ? '?viewer_id=' + viewerId : ''}`, null, false),
  updateProfile: (d) => apiRequest('PUT', '/users/me/profile', d),
  searchUsers: (q) => apiRequest('GET', `/users?q=${encodeURIComponent(q)}`, null, false),
  toggleFollow: (username) => apiRequest('POST', `/follows/${username}`),
  getFollowStatus: (username) => apiRequest('GET', `/follows/${username}/status`),
  getSuggestions: () => apiRequest('GET', '/follows/suggestions'),
  getFollowers: (username) => apiRequest('GET', `/users/${username}/followers`, null, false),
  getFollowing: (username) => apiRequest('GET', `/users/${username}/following`, null, false),
};

window.api = api;

// Auth helpers
const auth = {
  getToken: () => localStorage.getItem('sm_token'),
  getUser: () => { try { return JSON.parse(localStorage.getItem('sm_user')); } catch { return null; } },
  isLoggedIn: () => !!localStorage.getItem('sm_token'),
  login: (token, user) => { localStorage.setItem('sm_token', token); localStorage.setItem('sm_user', JSON.stringify(user)); },
  logout: () => { localStorage.removeItem('sm_token'); localStorage.removeItem('sm_user'); window.location.href = '/login.html'; },
  requireAuth: () => { if (!auth.isLoggedIn()) { window.location.href = '/login.html'; return false; } return true; },
  redirectIfLoggedIn: () => { if (auth.isLoggedIn()) window.location.href = '/'; },
};
window.auth = auth;

// Toast
function showToast(msg, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) { container = document.createElement('div'); container.id = 'toast-container'; container.className = 'toast-container'; document.body.appendChild(container); }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span class="toast-msg">${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('hiding'); setTimeout(() => toast.remove(), 300); }, 3000);
}
window.showToast = showToast;

// Format relative time
function timeAgo(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return `${diff}s`;
  if (diff < 3600) return `${Math.floor(diff/60)}m`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h`;
  return `${Math.floor(diff/86400)}d`;
}
window.timeAgo = timeAgo;

// Avatar helper
function renderAvatar(user, size = '') {
  const initial = (user.username || user.name || '?')[0].toUpperCase();
  const color = user.avatar_color || '#6c63ff';
  return `<div class="avatar ${size}" style="background:${color}">${initial}</div>`;
}
window.renderAvatar = renderAvatar;

// Render sidebar
function renderSidebar(activePage = 'feed') {
  const user = auth.getUser();
  const sidebar = document.getElementById('sidebar');
  if (!sidebar || !user) return;

  sidebar.innerHTML = `
    <div class="sidebar-logo">ConnectAlpha</div>
    <a href="/" class="nav-item ${activePage === 'feed' ? 'active' : ''}">
      <span class="icon">🏠</span><span>Home</span>
    </a>
    <a href="/explore.html" class="nav-item ${activePage === 'explore' ? 'active' : ''}">
      <span class="icon">🔍</span><span>Explore</span>
    </a>
    <a href="/profile.html?u=${user.username}" class="nav-item ${activePage === 'profile' ? 'active' : ''}">
      <span class="icon">👤</span><span>Profile</span>
    </a>
    <div class="nav-item" onclick="auth.logout()">
      <span class="icon">🚪</span><span>Logout</span>
    </div>
    <div class="sidebar-user" onclick="window.location.href='/profile.html?u=${user.username}'">
      ${renderAvatar(user, 'avatar-sm')}
      <div class="user-info">
        <div style="font-weight:700;font-size:0.88rem">@${user.username}</div>
      </div>
    </div>`;
}
window.renderSidebar = renderSidebar;
