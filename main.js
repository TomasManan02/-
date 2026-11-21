// ================================
// 1) Select Elements HTML
// ================================
const darkMode = document.getElementById("mode");
const expensesList = document.getElementById("expensesList");

const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const addBtn = document.getElementById("addBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formMessage = document.getElementById("formMessage");

const totalAmountElement = document.getElementById("totalAmount");
const expensesCountElement = document.getElementById("expensesCount");
const largestExpenseElement = document.getElementById("largestExpense");

const STORAGE_KEY = "masrofaty-expenses";

// ================================
// 2) بيانات التطبيق
// ================================
let expenses = loadExpenses();
let editingExpenseId = null;

// ================================
// 3)  Loading Data from LocalStorage
// ================================
function loadExpenses() {
    try {
        const savedExpenses = localStorage.getItem(STORAGE_KEY);
        return savedExpenses ? JSON.parse(savedExpenses) : [];
    } catch (error) {
        console.error("حدثت مشكلة أثناء قراءة المصاريف:", error);
        return [];
    }
}

// Save Expenses
function saveExpenses() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

// ================================
// 4) Light & Dark Mode
// ================================
darkMode.addEventListener("click", () => {
    document.body.classList.toggle("active");

    const icon = darkMode.querySelector("i");
    const isDark = document.body.classList.contains("active");

    icon.classList.toggle("fa-moon", !isDark);
    icon.classList.toggle("fa-sun", isDark);

    darkMode.setAttribute(
        "aria-label",
        isDark ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"
    );
});

// ================================
// 5) Add & UpDate Expenses
// ================================
addBtn.addEventListener("click", () => {
    const expenseData = {
        description: descriptionInput.value.trim(),
        amount: Number(amountInput.value),
        category: categoryInput.value,
        date: dateInput.value
    };

    // cheack data
    if (
        !expenseData.description ||
        !Number.isFinite(expenseData.amount) ||
        expenseData.amount <= 0 ||
        !expenseData.category ||
        !expenseData.date
    ) {
        showMessage("من فضلك أدخل الوصف والمبلغ والتصنيف والتاريخ بشكل صحيح.", "error");
        return;
    }

    if (editingExpenseId) {
        // Editing ExpenseId
        expenses = expenses.map((expense) => {
            if (expense.id === editingExpenseId) {
                return { ...expense, ...expenseData };
            }
            return expense;
        });

        showMessage("تم تعديل المصروف بنجاح.", "success");
    } else {
        // Create Array & Add in Array
        const newExpense = {
            id: createExpenseId(),
            ...expenseData
        };

        expenses.push(newExpense);
        showMessage("تمت إضافة المصروف بنجاح.", "success");
    }

    saveExpenses();
    renderExpenses();
    resetForm();
});

// إنشاء ID مستقل لكل مصروف
function createExpenseId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// ================================
// 6) show all Expenses
// ================================
function renderExpenses() {
    expensesList.innerHTML = "";

    if (expenses.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty_message";
        emptyMessage.textContent = "لسه مفيش مصاريف. ابدأ بإضافة أول مصروف.";
        expensesList.append(emptyMessage);
    } else {
        expenses.forEach((expense) => {
            displayExpense(expense);
        });
    }

    updateStatistics();
}

// إنشاء كارت مستقل لمصروف واحد
function displayExpense(expense) {
    const item = document.createElement("article");
    item.classList.add("expense-item");
    item.dataset.id = expense.id;

    // أيقونة التصنيف
    const iconBox = document.createElement("div");
    iconBox.className = "expense_icon";

    const icon = document.createElement("i");
    icon.className = getCategoryIcon(expense.category);
    icon.setAttribute("aria-hidden", "true");
    iconBox.append(icon);

    // الوصف والتاريخ والتصنيف
    const textDiv = document.createElement("div");
    textDiv.className = "text_d";

    const title = document.createElement("h3");
    title.textContent = expense.description;

    const info = document.createElement("p");
    info.textContent = `${expense.category} · ${formatDate(expense.date)}`;

    textDiv.append(title, info);

    const expenseInfo = document.createElement("div");
    expenseInfo.className = "expense_info";
    expenseInfo.append(iconBox, textDiv);

    // السعر وأزرار التحكم
    const buttonsDiv = document.createElement("div");
    buttonsDiv.className = "up_del";

    const price = document.createElement("span");
    price.className = "price";
    price.textContent = formatMoney(expense.amount);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn btn-delete";
    deleteBtn.type = "button";
    deleteBtn.textContent = "مسح";
    deleteBtn.dataset.action = "delete";
    deleteBtn.setAttribute("aria-label", `مسح ${expense.description}`);

    const updateBtn = document.createElement("button");
    updateBtn.className = "btn";
    updateBtn.type = "button";
    updateBtn.textContent = "تعديل";
    updateBtn.dataset.action = "edit";
    updateBtn.setAttribute("aria-label", `تعديل ${expense.description}`);

    buttonsDiv.append(price, deleteBtn, updateBtn);
    item.append(expenseInfo, buttonsDiv);
    expensesList.append(item);
}

// ================================
// 7) الحذف والتعديل
// ================================
expensesList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const expenseCard = button.closest(".expense-item");
    if (!expenseCard) return;

    const expenseId = expenseCard.dataset.id;
    const action = button.dataset.action;

    if (action === "delete") {
        deleteExpense(expenseId);
    }

    if (action === "edit") {
        editExpense(expenseId);
    }
});

function deleteExpense(id) {
    expenses = expenses.filter((expense) => expense.id !== id);

    if (editingExpenseId === id) {
        resetForm();
    }

    saveExpenses();
    renderExpenses();
    showMessage("تم مسح المصروف.", "success");
}

function editExpense(id) {
    const expense = expenses.find((item) => item.id === id);
    if (!expense) return;

    editingExpenseId = id;

    descriptionInput.value = expense.description;
    amountInput.value = expense.amount;
    categoryInput.value = expense.category;
    dateInput.value = expense.date;

    addBtn.textContent = "حفظ التعديل";
    cancelEditBtn.hidden = false;

    showMessage("عدّل البيانات ثم اضغط حفظ التعديل.", "success");
    descriptionInput.focus();

    document.getElementById("adding").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// إلغاء وضع التعديل
cancelEditBtn.addEventListener("click", resetForm);

// ================================
// 8) تحديث الإحصائيات تلقائيًا
// ================================
function updateStatistics() {
    const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const count = expenses.length;
    const largest = expenses.reduce(
        (max, expense) => Math.max(max, expense.amount),
        0
    );

    totalAmountElement.textContent = formatMoney(total);
    expensesCountElement.textContent = count.toLocaleString("en-US");
    largestExpenseElement.textContent = formatMoney(largest);
}

// ================================
// 9) دوال مساعدة
// ================================
function formatMoney(value) {
    return `${Number(value).toLocaleString("en-US", {
        maximumFractionDigits: 2
    })} ج.م`;
}

function formatDate(dateValue) {
    if (!dateValue) return "";
    const [year, month, day] = dateValue.split("-");
    return `${year}-${month}-${day}`;
}

function getCategoryIcon(categoryName) {
    const icons = {
        "أكل": "fa-solid fa-utensils",
        "فواتير": "fa-solid fa-receipt",
        "خروجات": "fa-solid fa-martini-glass",
        "كهرباء": "fa-solid fa-bolt",
        "مياه": "fa-solid fa-droplet"
    };

    return icons[categoryName] || "fa-solid fa-wallet";
}

function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form_message ${type}`;
}

function resetForm() {
    descriptionInput.value = "";
    amountInput.value = "";
    categoryInput.value = "";
    dateInput.value = "";

    editingExpenseId = null;
    addBtn.textContent = "إضافة";
    cancelEditBtn.hidden = true;
}

renderExpenses();
