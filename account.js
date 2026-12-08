const profileView = document.getElementById('profile-view');
const profileEdit = document.getElementById('profile-edit');

const viewPhoto = document.getElementById('view-photo');
const viewName = document.getElementById('view-name');
const viewEmail = document.getElementById('view-email');
const viewPhone = document.getElementById('view-phone');
const viewBio = document.getElementById('view-bio');

const editPhoto = document.getElementById('edit-photo');

const inputName = document.getElementById('input-name');
const inputEmail = document.getElementById('input-email');
const inputPhone = document.getElementById('input-phone');
const inputBio = document.getElementById('input-bio');
const inputPhoto = document.getElementById('input-photo');

const formError = document.getElementById('form-error');

const btnEdit = document.getElementById('btn-edit');
const btnSave = document.getElementById('btn-save');
const btnCancel = document.getElementById('btn-cancel');
const btnRemovePhoto = document.getElementById('btn-remove-photo');

const defaultProfile = {
    name: 'Mac Miller',
    email: 'user@gmail.com',
    phone: '081234567890',
    bio: 'Belum ada bio.',
    photo: ''
};

let profile = JSON.parse(localStorage.getItem('myProfile')) || defaultProfile;

let temporaryPhoto = profile.photo;
function renderProfile() {

    viewName.textContent = profile.name;
    viewEmail.textContent = profile.email;
    viewPhone.textContent = profile.phone;
    viewBio.textContent = profile.bio;

    const photo = profile.photo || 'https://placehold.co/150x150?text=Profile';

    viewPhoto.src = photo;
    editPhoto.src = photo;

}
function openEdit() {

    profileView.hidden = true;
    profileEdit.hidden = false;

    inputName.value = profile.name;
    inputEmail.value = profile.email;
    inputPhone.value = profile.phone;
    inputBio.value = profile.bio;

    temporaryPhoto = profile.photo;

    formError.textContent = '';

}

function cancelEdit() {

    profileEdit.hidden = true;
    profileView.hidden = false;

    temporaryPhoto = profile.photo;

    inputPhoto.value = '';

    formError.textContent = '';

    renderProfile();

}
inputPhoto.addEventListener('change', function () {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
        formError.textContent = 'File harus berupa gambar!';
        this.value = '';
        return;
    }

    if (file.size > 2 * 1024 * 1024) {
        formError.textContent = 'Ukuran foto maksimal 2 MB!';
        this.value = '';
        return;
    }

    const reader = new FileReader();

    reader.onload = function (event) {

        temporaryPhoto = event.target.result;

        editPhoto.src = temporaryPhoto;

        formError.textContent = '';

    };

    reader.readAsDataURL(file);

});

btnRemovePhoto.addEventListener('click', function () {

    temporaryPhoto = '';

    editPhoto.src = 'https://placehold.co/150x150?text=Profile';

    inputPhoto.value = '';

});

function saveProfile() {

    const name = inputName.value.trim();
    const email = inputEmail.value.trim();
    const phone = inputPhone.value.trim();
    const bio = inputBio.value.trim();


    if (!name || !email || !phone) {
        formError.textContent = 'Nama, email, dan nomor HP wajib diisi!';
        return;
    }

    if (!inputEmail.checkValidity()) {
        formError.textContent = 'Format email tidak valid!';
        return;
    }

  

    profile = {
        name: name,
        email: email,
        phone: phone,
        bio: bio || 'Belum ada bio.',
        photo: temporaryPhoto
    };


    try {
        localStorage.setItem('myProfile', JSON.stringify(profile));
        
    } catch (error) {

        formError.textContent = 'Gagal menyimpan data. Ukuran foto mungkin terlalu besar.';
        return;

    }

  

    renderProfile();

    profileEdit.hidden = true;
    profileView.hidden = false;
    inputPhoto.value = '';
    formError.textContent = '';

}




btnEdit.addEventListener('click', openEdit);
btnSave.addEventListener('click', saveProfile);
btnCancel.addEventListener('click', cancelEdit);

renderProfile();