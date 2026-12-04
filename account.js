const STORAGE_KEY = "taskapp_profile";
const MAX_PHOTO_BYTES = 1024 * 1024; // 1 MB

// Avatar bawaan (inisial) agar tidak perlu file gambar
function defaultAvatar(name) {
  const initial = (name || "?").trim().charAt(0).toUpperCase() || "?";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112">` +
    `<rect width="100%" height="100%" fill="#2f6fed"/>` +
    `<text x="50%" y="50%" fill="#fff" font-size="52" font-family="sans-serif" ` +
    `text-anchor="middle" dominant-baseline="central">${initial}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const defaultProfile = {
  name: "Nama Pengguna",
  email: "user@email.com",
  phone: "-",
  bio: "Belum ada bio.",
  photo: ""
};

function loadProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return { ...defaultProfile, ...saved };
  } catch {
    return { ...defaultProfile };
  }
}

function saveProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false; // mis. penyimpanan penuh
  }
}

// Elemen
const $ = (id) => document.getElementById(id);
const viewBox = $("profile-view");
const editBox = $("profile-edit");
const errorEl = $("form-error");

let profile = loadProfile();
let draftPhoto = ""; // foto sementara saat edit

function renderView() {
  $("view-name").textContent = profile.name;
  $("view-email").textContent = profile.email;
  $("view-phone").textContent = profile.phone;
  $("view-bio").textContent = profile.bio;
  $("view-photo").src = profile.photo || defaultAvatar(profile.name);
}

function openEdit() {
  $("input-name").value = profile.name;
  $("input-email").value = profile.email;
  $("input-phone").value = profile.phone === "-" ? "" : profile.phone;
  $("input-bio").value = profile.bio === defaultProfile.bio ? "" : profile.bio;
  draftPhoto = profile.photo;
  $("edit-photo").src = draftPhoto || defaultAvatar(profile.name);
  errorEl.textContent = "";
  viewBox.hidden = true;
  editBox.hidden = false;
  $("input-name").focus();
}

function closeEdit() {
  editBox.hidden = true;
  viewBox.hidden = false;
}

function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    errorEl.textContent = "File harus berupa gambar.";
    return;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    errorEl.textContent = "Ukuran foto maksimal 1 MB.";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    draftPhoto = reader.result;
    $("edit-photo").src = draftPhoto;
    errorEl.textContent = "";
  };
  reader.readAsDataURL(file);
}

function handleSave() {
  const name = $("input-name").value.trim();
  const email = $("input-email").value.trim();
  const phone = $("input-phone").value.trim();
  const bio = $("input-bio").value.trim();

  if (!name) {
    errorEl.textContent = "Nama tidak boleh kosong.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errorEl.textContent = "Format email tidak valid.";
    return;
  }

  const updated = {
    name,
    email,
    phone: phone || "-",
    bio: bio || defaultProfile.bio,
    photo: draftPhoto
  };

  if (!saveProfile(updated)) {
    errorEl.textContent = "Gagal menyimpan. Coba pakai foto yang lebih kecil.";
    return;
  }
  profile = updated;
  renderView();
  closeEdit();
}

// Event
$("btn-edit").addEventListener("click", openEdit);
$("btn-cancel").addEventListener("click", closeEdit);
$("btn-save").addEventListener("click", handleSave);
$("input-photo").addEventListener("change", handlePhoto);
$("btn-remove-photo").addEventListener("click", () => {
  draftPhoto = "";
  $("edit-photo").src = defaultAvatar($("input-name").value);
});

renderView();
