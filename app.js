// Patched frontend app.js to use backend API (minimal replacement of simulated logic)
const app = {
  currentUser: null,
  currentView: 'dashboard',
  selectedFile: null,
  videos: [],
  courses: [],
  enrollments: [],
  transactions: [],
  activities: [],

  init() {
    console.log('App initialized (API mode)');
    const token = localStorage.getItem('token');
    if (token) {
      // optionally fetch user info - backend returns user on login/register
      const stored = localStorage.getItem('user');
      if (stored) {
        this.currentUser = JSON.parse(stored);
        this.showMainApp();
        this.updateUserInterface();
        this.navigate('dashboard');
      }
    }
  },

  // Show/hide main UI
  showMainApp() {
    document.getElementById('auth-page').classList.remove('active');
    document.getElementById('main-app').classList.add('active');
  },

  login() {
    // show a simple prompt for email/password (replaceable with full form)
    const email = prompt('Email for demo login:','demo@skillshare.com');
    const password = prompt('Password:','password123');
    if (!email || !password) return alert('Canceled');
    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }).then(r => r.json()).then(data => {
      if (data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        this.currentUser = data.user;
        this.showMainApp();
        this.updateUserInterface();
        this.navigate('dashboard');
      } else {
        alert(data.message || 'Login failed');
      }
    }).catch(err => { console.error(err); alert('Login error') });
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser = null;
    document.getElementById('auth-page').classList.add('active');
    document.getElementById('main-app').classList.remove('active');
  },

  updateUserInterface() {
    if (!this.currentUser) return;
    document.getElementById('nav-credits').textContent = this.currentUser.credits;
    document.getElementById('user-initials').textContent = this.currentUser.initials || this.currentUser.name?.[0] || 'U';
    document.getElementById('dropdown-username').textContent = this.currentUser.name;
    document.getElementById('dropdown-email').textContent = this.currentUser.email;
  },

  toggleUserMenu() {
    const dropdown = document.getElementById('user-dropdown');
    dropdown.classList.toggle('active');
  },

  navigate(view) {
    this.currentView = view;
    const views = document.querySelectorAll('.view');
    views.forEach(v => v.classList.remove('active'));
    const viewId = view + '-view';
    const viewElement = document.getElementById(viewId);
    if (viewElement) viewElement.classList.add('active');

    switch(view) {
      case 'dashboard': this.loadDashboard(); break;
      case 'browse': this.loadBrowseCourses(); break;
      case 'upload': this.resetUploadForm(); break;
      case 'create-course': this.loadCreateCourse(); break;
      case 'transactions': this.loadTransactions(); break;
      case 'profile': this.loadProfile(); break;
    }

    const dropdown = document.getElementById('user-dropdown');
    if (dropdown) dropdown.classList.remove('active');
  },

  // Dashboard
  loadDashboard() {
    // fetch user transactions/activities if needed
    // update stats locally
    if (!this.currentUser) return;
    document.getElementById('stat-credits').textContent = this.currentUser.credits;
    document.getElementById('stat-videos').textContent = this.videos.length;
    document.getElementById('stat-teaching').textContent = this.courses.filter(c => c.instructorId === this.currentUser.id).length;
    document.getElementById('stat-enrolled').textContent = this.enrollments.length;
  },

  // Upload helpers
  handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    const validTypes = ['video/mp4','video/webm'];
    if (!validTypes.includes(file.type)) {
      alert('Please select a .mp4 or .webm file');
      return;
    }
    this.selectedFile = file;
    document.getElementById('file-upload-area').style.display = 'none';
    document.getElementById('file-selected').style.display = 'flex';
    document.getElementById('file-name').textContent = file.name;
  },

  removeFile() {
    this.selectedFile = null;
    document.getElementById('video-file').value = '';
    document.getElementById('file-upload-area').style.display = 'flex';
    document.getElementById('file-selected').style.display = 'none';
  },

  handleVideoUpload(event) {
    event.preventDefault();
    if (!this.selectedFile) return alert('Please select a video file');
    const title = document.getElementById('video-title').value;
    const description = document.getElementById('video-description').value;
    const token = localStorage.getItem('token');
    const fd = new FormData();
    fd.append('video', this.selectedFile);
    fd.append('title', title);
    fd.append('description', description);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/videos/upload', true);
    xhr.setRequestHeader('Authorization', 'Bearer ' + token);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        document.getElementById('upload-progress').style.display = 'block';
        document.getElementById('progress-fill').style.width = pct + '%';
        document.getElementById('progress-text').textContent = `Uploading... ${pct}%`;
      }
    
,
async submitCourse(event) {
    event.preventDefault();
    const token = localStorage.getItem('token');
    const title = document.getElementById('cc-title').value;
    const description = document.getElementById('cc-description').value;
    const category = document.getElementById('cc-category').value;
    const price = document.getElementById('cc-price').value;
    const videoIds = document.getElementById('cc-video-ids').value
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    const res = await fetch('/api/courses', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({ title, description, category, price, videoIds })
    });
    const data = await res.json();
    if (res.ok) {
        alert("Course created!");
        this.navigate('browse');
    } else {
        alert(data.message || "Failed to create course");
    }
}


};
    xhr.onload = () => {
      if (xhr.status === 200) {
        const res = JSON.parse(xhr.responseText);
        alert('Upload complete. You earned 10 credits.');
        // update user credits
        this.currentUser.credits = res.credits;
        localStorage.setItem('user', JSON.stringify(this.currentUser));
        this.updateUserInterface();
        this.resetUploadForm();
      } else {
        alert('Upload failed');
      }
    
,
async submitCourse(event) {
    event.preventDefault();
    const token = localStorage.getItem('token');
    const title = document.getElementById('cc-title').value;
    const description = document.getElementById('cc-description').value;
    const category = document.getElementById('cc-category').value;
    const price = document.getElementById('cc-price').value;
    const videoIds = document.getElementById('cc-video-ids').value
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    const res = await fetch('/api/courses', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({ title, description, category, price, videoIds })
    });
    const data = await res.json();
    if (res.ok) {
        alert("Course created!");
        this.navigate('browse');
    } else {
        alert(data.message || "Failed to create course");
    }
}


};
    xhr.send(fd);
  },

  resetUploadForm() {
    const form = document.getElementById('upload-form');
    if (form) form.reset();
    this.removeFile();
    document.getElementById('upload-progress').style.display = 'none';
    document.getElementById('upload-btn').disabled = false;
    document.getElementById('progress-fill').style.width = '0%';
  },

  // Browse courses
  async loadBrowseCourses() {
    const res = await fetch('/api/courses');
    const data = await res.json();
    this.courses = data;
    this.renderCourses(data, 'courses-grid');
  },

  renderCourses(courses, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (courses.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No courses found</p></div>';
      return;
    }
    container.innerHTML = courses.map(course => `
      <div class="course-card" onclick="app.viewCourseDetail('${course._id}')">
        <div class="course-thumbnail">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="6" width="20" height="12" rx="2" stroke="var(--color-primary)" stroke-width="2"/>
            <path d="M10 9L14 12L10 15V9Z" fill="var(--color-primary)"/>
          </svg>
          <div class="video-count">${course.videos?.length || 0} videos</div>
        </div>
        <div class="course-content">
          <span class="course-category">${course.category || ''}</span>
          <h3 class="course-title">${course.title}</h3>
          <div class="course-instructor">${course.instructor?.name || ''}</div>
          <div class="course-footer">
            <div class="course-price">${course.price} <span>credits</span></div>
          </div>
        </div>
      </div>
    `).join('');
  },

  async viewCourseDetail(courseId) {
    const res = await fetch('/api/courses/' + courseId);
    if (!res.ok) return alert('Course not found');
    const course = await res.json();
    this.currentCourse = course;
    // render in container if exists
    const container = document.getElementById('course-detail-container');
    if (!container) return alert('Course detail container missing in HTML');
    const isEnrolled = false; // for demo, you can fetch enrollment
    container.innerHTML = `
      <div class="course-detail-header">
        <h1>${course.title}</h1>
        <p>${course.description}</p>
        <div style="margin-top:12px;">
          <button class="btn btn--primary" onclick="app.enroll('${course._id}')">Enroll - ${course.price} credits</button>
        </div>
      </div>
      <div style="margin-top:16px;">
        <h3>Videos</h3>
        <div>
          ${course.videos.map(v => `<div style="cursor:pointer;" onclick="app.playVideo('${v._id}')">${v.title}</div>`).join('')}
        </div>
        <div style="margin-top:12px;">
          <video id="video-player" controls style="width:100%;max-height:420px;"></video>
        </div>
      </div>
    `;
  },

  async enroll(courseId) {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/enroll/' + courseId, { method: 'POST', headers: { Authorization: 'Bearer ' + token } });
    const data = await res.json();
    if (res.ok) {
      alert('Enrolled successfully');
      this.currentUser.credits = data.credits;
      localStorage.setItem('user', JSON.stringify(this.currentUser));
      this.updateUserInterface();
    } else {
      alert(data.message || 'Enrollment failed');
    }
  },

  async playVideo(videoId) {
    const token = localStorage.getItem('token');
    const res = await fetch('/api/videos/' + videoId + '/play', { headers: { Authorization: 'Bearer ' + token } });
    if (!res.ok) return alert('Cannot play video');
    const data = await res.json();
    const player = document.getElementById('video-player');
    if (player) player.src = data.url;
    else alert('Video player element missing');
  },

  // Placeholder methods
  loadCreateCourse() { /* implement course create UI to call POST /api/courses */ },
  loadTransactions() { /* fetch transactions */ },
  loadProfile() { /* fetch and render profile */ }

,
async submitCourse(event) {
    event.preventDefault();
    const token = localStorage.getItem('token');
    const title = document.getElementById('cc-title').value;
    const description = document.getElementById('cc-description').value;
    const category = document.getElementById('cc-category').value;
    const price = document.getElementById('cc-price').value;
    const videoIds = document.getElementById('cc-video-ids').value
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

    const res = await fetch('/api/courses', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({ title, description, category, price, videoIds })
    });
    const data = await res.json();
    if (res.ok) {
        alert("Course created!");
        this.navigate('browse');
    } else {
        alert(data.message || "Failed to create course");
    }
}


};

window.addEventListener('DOMContentLoaded', () => app.init());
