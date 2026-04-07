document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("sign");
  const emailInput = document.getElementById("email");
  const passInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirm_pass");

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const password = passInput.value;
    const confirmPass = confirmInput.value;

    if (!email) {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Email không được để trống",
      });
      return;
    }
    if (!emailRegex.test(email)) {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Email phải đúng định dạng",
      });
      return;
    }
    if (!password) {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Mật khẩu không được để trống",
      });
      return;
    }
    if (password.length < 6) {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Mật khẩu tối thiểu 6 ký tự",
      });
      return;
    }
    if (!confirmPass) {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Mật khẩu xác nhận không được để trống",
      });
      return;
    }
    if (password !== confirmPass) {
      Swal.fire({
        icon: "error",
        title: "Lỗi",
        text: "Mật khẩu xác nhận phải trùng khớp",
      });
      return;
    }

    const usersJSON = localStorage.getItem("users");
    const users = usersJSON ? JSON.parse(usersJSON) : [];

    const exists = users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (exists) {
      Swal.fire({
        icon: "warning",
        title: "Đã tồn tại",
        text: "Email này đã được đăng ký",
      });
      return;
    }
  
    const newId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    users.push({
      id: newId,
      fullName: "",
      email,
      password,
      phone: "",
      gender: null,
      status: true,
    });
    localStorage.setItem("users", JSON.stringify(users));

    Swal.fire({
      icon: "success",
      title: "Thành công",
      text: "Đăng ký thành công",
    });
    window.location.href = "./login.html";
  });
});
