// Declare switchTab in the outer scope so it can be exposed globally
function switchTab(tabName) {
  const loginTab = document.getElementById("login");
  const signupTab = document.getElementById("signup");
  const forgotPasswordSection = document.getElementById("forgotPasswordTab");
  const loginTabBtn = document.getElementById("login-tab");
  const signupTabBtn = document.getElementById("signup-tab");

  // Hide all tabs
  loginTab.style.display = "none";
  signupTab.style.display = "none";
  if (forgotPasswordSection) forgotPasswordSection.style.display = "none";

  // Remove active class from tab buttons
  loginTabBtn.classList.remove("active");
  signupTabBtn.classList.remove("active");

  // Show selected tab
  if (tabName === "login") {
    loginTab.style.display = "block";
    loginTabBtn.classList.add("active");
  } else if (tabName === "signup") {
    signupTab.style.display = "block";
    signupTabBtn.classList.add("active");
  } else if (tabName === "forgot") {
    if (forgotPasswordSection) forgotPasswordSection.style.display = "block";
  }
}

//  globall varaible
window.switchTab = switchTab;

document.addEventListener("DOMContentLoaded", () => {
  const loginTabBtn = document.getElementById("login-tab");
  const signupTabBtn = document.getElementById("signup-tab");
  const loginTab = document.getElementById("login");
  const signupTab = document.getElementById("signup");
  const forgotPasswordLink = document.getElementById("forgotPasswordLink");

  // Create Forgot Password section once DOM is ready
  let forgotPasswordSection = document.getElementById("forgotPasswordTab");
  if (!forgotPasswordSection) {
    forgotPasswordSection = document.createElement("div");
    forgotPasswordSection.className = "form-fields";
    forgotPasswordSection.id = "forgotPasswordTab";
    forgotPasswordSection.style.display = "none";
    forgotPasswordSection.innerHTML = `
      <div class="forgot-password-field">
        <h2>Reset Password</h2>
        <div class="form-group">
          <label for="resetEmail">Email <i class="fas fa-envelope"></i></label> <br>
          <input type="email" id="resetEmail" placeholder="example@gmail.com" />
        </div>
        <input type="submit" id="resetPasswordBtn" value="Reset Password" />
        <button type="button" id="backToLogin">Back to Login</button>
      </div>
    `;
    document.querySelector(".form-tab").appendChild(forgotPasswordSection);
  }

  // Set default tab
  switchTab("login");

  // Event listeners
  forgotPasswordLink?.addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("forgot");
  });

  document.getElementById("backToLogin")?.addEventListener("click", () => {
    switchTab("login");
  });

  // Login logic
  document
    .querySelector('#login input[type="submit"]')
    ?.addEventListener("click", (e) => {
      e.preventDefault();
      const email = document.querySelector("#login #loginemail").value;
      const password = document.querySelector("#login #loginpassword").value;
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find(
        (u) => u.email === email && u.password === password
      );
      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        localStorage.setItem("isLoggedIn", "true");
        showNotification('Login successful!');
        window.location.href = "app.html";
      } else {
        showNotification('Invalid email or password.');
      }
    });

  // Signup logic
  document.getElementById("signupForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("signupemail").value.trim();
    const password = document.getElementById("signuppassword").value;
    const confirmPassword = document.getElementById("signupcpassword").value;

    if (!username) {
      alert("Please enter a username.");
      return;
    }
    if (password !== confirmPassword) {
      showNotification('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      showNotification('Password must be at least 8 characters.');
      return;
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]");

    if (users.find((u) => u.email === email)) {
      showNotification('User with this email already exists.');
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name: username,
      email,
      password,
      balance: 1000.0,
      transactions: [
        {
          id: Date.now().toString(),
          type: "Welcome Bonus",
          amount: 1000.0,
          date: new Date().toISOString(),
          isCredit: true,
        },
      ],
      contacts: [],
      callHistory: [],
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(newUser));
    localStorage.setItem("isLoggedIn", "true");

    showNotification('Signup successful! Welcome bonus: ₦1000');
    window.location.href = "app.html";
  });

  // Forgot password logic
  document
    .getElementById("resetPasswordBtn")
    ?.addEventListener("click", (e) => {
      e.preventDefault();
      const resetEmail = document.getElementById("resetEmail").value;
      const users = JSON.parse(localStorage.getItem("users") || "[]");
      const user = users.find((u) => u.email === resetEmail);
      if (user) {
        const newPassword = "reset" + Math.random().toString(36).slice(-6);
        user.password = newPassword;
        localStorage.setItem("users", JSON.stringify(users));
        showNotification('A password reset has been sent to your email. (Demo: Check console)');
        console.log(`New password for ${resetEmail}: ${newPassword}`);
        setTimeout(() => switchTab("login"), 2000);
      }else if(!user){
        showNotification('please enter your username');
      }else {
        showNotification('No user found with this email.');

      }
    });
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
    }, 400); // Wait for transition
  }, duration);
}