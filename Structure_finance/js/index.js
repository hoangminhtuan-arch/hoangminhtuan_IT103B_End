const btnLogout = document.getElementById("btnLogout");

if (btnLogout) {
  btnLogout.addEventListener("click", (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Xác nhận đăng xuất?",
      text: "Bạn có chắc muốn đăng xuất không?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Đăng xuất",
      cancelButtonText: "Hủy",
    }).then((result) => {
      if (result.isConfirmed) {
        sessionStorage.removeItem("currentUser");

        Swal.fire({
          icon: "success",
          title: "Đã đăng xuất!",
          timer: 1200,
          showConfirmButton: false,
        }).then(() => {
          window.location.href = "./login.html";
        });
      }
    });
  });
}

//*********/
const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

if (!currentUser) {
  window.location.href = "./login.html";
}

const userKey = currentUser.id;
//^^^^^
document.addEventListener("DOMContentLoaded", () => {
  const currentUser = sessionStorage.getItem("currentUser");

  if (!currentUser) {
    window.location.href = "./login.html";
    return;
  }
//hiển thi email user
  const user = JSON.parse(currentUser);
  const userEl = document.querySelector(".right p");
  if (userEl) userEl.textContent = user.email;

  
  const init = () => {
    // load data theo user
    transactions =
    JSON.parse(localStorage.getItem(`transactions_${userKey}`)) || [];
    
    monthlyBudgets =
    JSON.parse(localStorage.getItem(`budgets_${userKey}`)) || [];
    
    monthlyCategories =
    JSON.parse(localStorage.getItem(`categories_${userKey}`)) || [];
    
    renderTransactions();
    renderCategories();
    updateCategoryDropdown();
    calculateRemaining();
  };
  
  init();
});


// STATE 
let transactions = [];
let monthlyBudgets = [];
let monthlyCategories = [];
let searchKeyword = "";
let sortOrder = "";
let currentPage = 1;
const pageSize = 5;

//  ELEMENT

const listElement = document.querySelector(".transaction-list");
const monthInput = document.querySelector(".month input");
const budgetInput = document.querySelector(".nganSach input");
const saveBudgetBtn = document.querySelector(".save");

const categoryNameInput = document.querySelectorAll(".manage_list")[0];
const categoryBudgetInput = document.querySelectorAll(".manage_list")[1];
const addCategoryBtn = document.querySelector(".add");
const cancelBtn = document.querySelector(".cancel");
const listData = document.querySelector(".listData");

const remainingMoneyEl = document.getElementById("remainingMoney");
//tast6
const searchInput = document.querySelector(".transaction_button input[type='text']");
const sortSelect = document.getElementById("sortSelect");
// UTILS 
const formatMoney = (num) => num.toLocaleString("vi-VN") + " VND";

const getSelectedMonth = () => monthInput.value;

//  SAVE
const saveTransactions = () => {
  localStorage.setItem(`transactions_${userKey}`, JSON.stringify(transactions));
};

const saveBudgets = () => {
  localStorage.setItem(`budgets_${userKey}`, JSON.stringify(monthlyBudgets));
};
const saveCategories = () => {
  localStorage.setItem(`categories_${userKey}`, JSON.stringify(monthlyCategories));
};

//INIT
const init = () => {
  renderTransactions();
  renderCategories();
  updateCategoryDropdown();
  calculateRemaining();
};

//TRANSACTIONS 
const renderTransactions = () => {
  const month = getSelectedMonth();

  let filtered = transactions.filter(t => t.month === month);

  // SEARCH
  if (searchKeyword) {
    filtered = filtered.filter(t =>
      t.content.toLowerCase().includes(searchKeyword)
    );
  }

  // SORT
  if (sortOrder === "asc") {
    filtered.sort((a, b) => a.amount - b.amount);
  } else if (sortOrder === "desc") {
    filtered.sort((a, b) => b.amount - a.amount);
  }

  // PAGINATION
  const totalPages = Math.ceil(filtered.length / pageSize);
  if (currentPage > totalPages) currentPage = 1;

  const start = (currentPage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  let html = "";

  paginated.forEach((t, index) => {
    html += `
      <li>
        ${start + index + 1}. ${t.content}: ${formatMoney(t.amount)}
        <span onclick="handleDeleteTransaction(${t.id})" class="delete">Xoá</span>
      </li>
    `;
  });

  listElement.innerHTML = html || "<p>Không có kết quả</p>";

  renderPagination(totalPages);
  calculateRemaining();
};

const handleDeleteTransaction = (id) => {
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions(); // gọi function
  renderTransactions();
};

const addTransaction = () => {
  const amountInp = document.getElementById("inpAmount");
  const categoryInp = document.getElementById("inpCategory");
  const noteInp = document.getElementById("inpNote");

  const amount = Number(amountInp.value);
  const category = categoryInp.value;
  const note = noteInp.value.trim();
  const month = getSelectedMonth();

  if (!month) return Swal.fire("Chọn tháng trước!");
  if (!amount || amount <= 0 || !category)
    return Swal.fire("Thiếu dữ liệu!");

  const newTransaction = {
    id: Date.now(),
    content: note ? `${category} - ${note}` : category,
    amount,
    month,
  };

  transactions.push(newTransaction);
  saveTransactions();
  renderTransactions();

  amountInp.value = "";
  categoryInp.value = "";
  noteInp.value = "";

  Swal.fire("Thành công!", "Đã thêm chi tiêu", "success");
};

// BUDGET 
saveBudgetBtn.addEventListener("click", () => {
  const month = getSelectedMonth();
  const budget = Number(budgetInput.value);

  if (!month || budget <= 0) {
    Swal.fire("Lỗi!", "Nhập thiếu dữ liệu", "warning");
    return;
  }

  const index = monthlyBudgets.findIndex(b => b.month === month);

  if (index !== -1) {
    monthlyBudgets[index].budget = budget;
  } else {
    monthlyBudgets.push({ month, budget });
  }

saveBudgets(); 
calculateRemaining();

  Swal.fire("OK", "Đã lưu ngân sách", "success");
});

// CATEGORY 
let isEditing = false;
let currentEditId = null;

const getCategories = () => {
  const month = getSelectedMonth();
  const monthData = monthlyCategories.find(m => m.month === month);
  return monthData ? monthData.categories : [];
};

addCategoryBtn.addEventListener("click", () => {
  const name = categoryNameInput.value.trim();
  const budget = Number(categoryBudgetInput.value);
  const month = getSelectedMonth();

  if (!month || !name || budget <= 0) {
    Swal.fire("Thiếu dữ liệu!");
    return;
  }

  let monthData = monthlyCategories.find(m => m.month === month);

  if (!monthData) {
    monthData = { month, categories: [] };
    monthlyCategories.push(monthData);
  }

if (isEditing) {
  const cat = monthData.categories.find(c => c.id === currentEditId);
  cat.name = name;
  cat.budget = budget;

  isEditing = false;
  currentEditId = null;
  addCategoryBtn.textContent = "Thêm danh mục";
  cancelBtn.style.display = "none";
} else {
  monthData.categories.push({
    id: Date.now(),
    name,
    budget,
  });
}

saveCategories();

  renderCategories();
  updateCategoryDropdown();

  categoryNameInput.value = "";
  categoryBudgetInput.value = "";
});

const renderCategories = () => {
  const categories = getCategories();

  if (categories.length === 0) {
    listData.innerHTML = "<p>Chưa có danh mục</p>";
    return;
  }

  let html = "";

  categories.forEach(c => {
    html += `
      <div class="data">
        <p>${c.name} - Giới hạn: ${formatMoney(c.budget)}</p>
        <div>
          <button onclick="handleEditCategory(${c.id})">Sửa</button>
          <button onclick="handleDeleteCategory(${c.id})">Xóa</button>
        </div>
      </div>
    `;
  });

  listData.innerHTML = html;
};

const handleEditCategory = (id) => {
  const categories = getCategories();
  const cate = categories.find(c => c.id === id);

  categoryNameInput.value = cate.name;
  categoryBudgetInput.value = cate.budget;

  isEditing = true;
  currentEditId = id;

  addCategoryBtn.textContent = "Cập nhật";
  cancelBtn.style.display = "inline-block";
};

cancelBtn.addEventListener("click", () => {
  isEditing = false;
  currentEditId = null;

  categoryNameInput.value = "";
  categoryBudgetInput.value = "";

  addCategoryBtn.textContent = "Thêm danh mục";
  cancelBtn.style.display = "none";
});

const handleDeleteCategory = (id) => {
  const month = getSelectedMonth();
  const monthData = monthlyCategories.find(m => m.month === month);

  if (!monthData) return;

  Swal.fire({
    title: "Xác nhận xóa?",
    text: "Danh mục sẽ bị xóa vĩnh viễn!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Xóa",
    cancelButtonText: "Hủy",
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#6b7280",
  }).then((result) => {
    if (result.isConfirmed) {
      monthData.categories = monthData.categories.filter(c => c.id !== id);

      saveCategories();
      renderCategories();
      updateCategoryDropdown();

      Swal.fire({
        icon: "success",
        title: "Đã xóa!",
        timer: 1200,
        showConfirmButton: false,
      });
    }
  });
};

// DROPDOWN 
const updateCategoryDropdown = () => {
  const select = document.getElementById("inpCategory");
  if (!select) return;

  const categories = getCategories();

  let html = `<option value="">Chọn danh mục</option>`;

  categories.forEach(c => {
    html += `<option value="${c.name}">${c.name}</option>`;
  });

  select.innerHTML = html;
};

//REMAINING 
const calculateRemaining = () => {
  const month = getSelectedMonth();

  const budgetData = monthlyBudgets.find(b => b.month === month);
  const budget = budgetData ? budgetData.budget : 0;

  const total = transactions
    .filter(t => t.month === month)
    .reduce((sum, t) => sum + t.amount, 0);

  const remaining = budget - total;

  remainingMoneyEl.textContent = formatMoney(remaining);
  remainingMoneyEl.style.color = remaining < 0 ? "#ef4444" : "#22c55e";
};

//  EVENTS 
monthInput.addEventListener("change", () => {
  renderTransactions();
  renderCategories();
  updateCategoryDropdown();
  calculateRemaining();
});

const btnAddSpending = document.getElementById("btnAddSpending");

btnAddSpending.addEventListener("click", addTransaction);
//Tast 6

searchInput.addEventListener("input", (e) => {
  searchKeyword = e.target.value.toLowerCase();
  currentPage = 1;
  renderTransactions();
});
// tang giam

sortSelect.addEventListener("change", (e) => {
  sortOrder = e.target.value; 
  renderTransactions();
});

const renderPagination = (totalPages) => {
  const container = document.querySelector(".pagination");

  if (!container) return;

  let html = `
    <button class="page-btn" onclick="changePage(-1)">Previous</button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button 
        class="page-number ${i === currentPage ? "active" : ""}" 
        onclick="goToPage(${i})"
      >
        ${i}
      </button>
    `;
  }

  html += `
    <button class="page-btn" onclick="changePage(1)">Next</button>
  `;

  container.innerHTML = html;
};
//
const changePage = (step) => {
  currentPage += step;
  renderTransactions();
};

const goToPage = (page) => {
  currentPage = page;
  renderTransactions();
};