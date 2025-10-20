document.addEventListener("DOMContentLoaded", () => {
  const phoneNumberInput = document.getElementById("phoneNumberInput");
  const clearNumber = document.getElementById("clearNumber");
  const dialButtons = document.querySelectorAll(".dial-btn");
  const callBtn = document.getElementById("callBtn");
  const callInterface = document.getElementById("callInterface");
  const callingName = document.getElementById("callingName");
  const callingNumber = document.getElementById("callingNumber");
  const callStatus = document.getElementById("callStatus");
  const callTimer = document.getElementById("callTimer");
  const endCallBtn = document.getElementById("endCallBtn");

  let callStartTime = null;
  let callTimerInterval = null;
  let currentCallCost = 0;

  const CALL_COST_PER_MINUTE = 5.0;

  function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
  }

  function updateUser(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const userIndex = users.findIndex((u) => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      localStorage.setItem("users", JSON.stringify(users));
    }
  }

  dialButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const number = btn.getAttribute("data-number");
      phoneNumberInput.value += number;
    });
  });

  clearNumber.addEventListener("click", () => {
    phoneNumberInput.value = "";
  });

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  }

  function startCallTimer() {
    let seconds = 0;
    callTimerInterval = setInterval(() => {
      seconds++;
      callTimer.textContent = formatTime(seconds);
      currentCallCost = (seconds / 60) * CALL_COST_PER_MINUTE;
    }, 1000);
  }

  function stopCallTimer() {
    if (callTimerInterval) {
      clearInterval(callTimerInterval);
      callTimerInterval = null;
    }
  }

  callBtn.addEventListener("click", () => {
    const number = phoneNumberInput.value.trim();

    if (!number) {
      showNotification("Please enter a phone number");
      return;
    }

    function validatePhoneNumber(number) {
      // Remove spaces or dashes
      number = number.replace(/[\s-]/g, "");

      // Nigerian phone number regex (starts with 0, then valid prefixes, followed by 8 digits)
      const nigeriaRegex =
        /^(0)(70|80|81|90|91|89|81|91|701|702|703|704|705|706|707|708|709|810|811|812|813|814|815|816|817|818|819|901|902|903|904|905|906|907|908|909|915|916|917|918|919)\d{7}$/;

      if (!nigeriaRegex.test(number)) {
        showNotification('Please enter a valid Nigerian phone number');
        return false;
      }

      return true;
    }

    const user = getCurrentUser();
    if (user.balance < CALL_COST_PER_MINUTE) {
      showNotification('Insufficient balance. Please fund your wallet.');
      return;
    }

    document.querySelector(".dial-pad-container").style.display = "none";
    callInterface.classList.remove("hidden");
    
    callingNumber.textContent = number;
    callStatus.textContent = "Ringing...";
    callTimer.textContent = "00:00";
    currentCallCost = 0;

    setTimeout(() => {
      callStatus.textContent = "Connected";
      callStartTime = Date.now();
      startCallTimer();
    }, 2000);
  });

  endCallBtn.addEventListener("click", () => {
    stopCallTimer();

    const number = callingNumber.textContent;
    const duration = callTimer.textContent;
    const callCost = Math.max(currentCallCost, CALL_COST_PER_MINUTE);

    const user = getCurrentUser();

    if (user.balance >= callCost) {
      user.balance -= callCost;

      const callRecord = {
        id: Date.now().toString(),
        number: number,
        duration: duration,
        cost: callCost,
        timestamp: new Date().toISOString(),
        status: "completed",
      };

      if (!user.callHistory) {
        user.callHistory = [];
      }
      user.callHistory.push(callRecord);

      const transaction = {
        id: Date.now().toString(),
        type: `Call to ${number}`,
        amount: callCost,
        date: new Date().toISOString(),
        isCredit: false,
      };

      user.transactions.push(transaction);
      updateUser(user);

      if (window.refreshWallet) {
        window.refreshWallet();
        if (window.refreshWallet) {
          window.refreshWallet();
        }
      }
    }

    callInterface.classList.add("hidden");
    document.querySelector(".dial-pad-container").style.display = "block";
    phoneNumberInput.value = "";

    alert(`Call ended. Duration: ${duration}. Cost: ₦${callCost.toFixed(2)}`);

    displayCallHistory();
  });

  function displayCallHistory() {
    const callHistoryList = document.getElementById("callHistoryList");
    if (!callHistoryList) return;

    const user = getCurrentUser();
    callHistoryList.innerHTML = "";

    if (!user.callHistory || user.callHistory.length === 0) {
      callHistoryList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📞</div>
          <div class="empty-state-text">No call history yet</div>
        </div>
      `;
      return;
    }

    const sortedHistory = [...user.callHistory].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    sortedHistory.forEach((call) => {
      const callItem = document.createElement("div");
      callItem.className = "call-history-item";

      const date = new Date(call.timestamp);
      const formattedDate =
        date.toLocaleDateString() + " " + date.toLocaleTimeString();

      callItem.innerHTML = `
        <div>
          <div class="transaction-type">${call.number}</div>
          <div class="call-details">Duration: ${
            call.duration
          } | Cost: ₦${call.cost.toFixed(2)}</div>
          <div class="transaction-date">${formattedDate}</div>
        </div>
      `;

      callHistoryList.appendChild(callItem);
    });
  }

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.target.classList.contains("active")) {
        displayCallHistory();
      }
    });
  });

  const historySection = document.getElementById("historySection");
  if (historySection) {
    observer.observe(historySection, {
      attributes: true,
      attributeFilter: ["class"],
    });
    displayCallHistory();
  }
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
