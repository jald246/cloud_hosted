const { Client, Account, Databases, Query, ID } = Appwrite;
const client = new Client();

client
    .setEndpoint(ENV.APPWRITE_ENDPOINT) 
    .setProject(ENV.APPWRITE_PROJECT_ID);             // Replace with your real Appwrite Project ID

const account = new Account(client);
const databases = new Databases(client);

const DATABASE_ID = ENV.APPWRITE_DATABASE_ID;       // Replace with your real Database ID
const COLLECTION_ID = ENV.APPWRITE_COLLECTION_ID;   // Replace with your real Collection ID

let currentUserId = null;

const authView = document.getElementById('authView');
const dashboardView = document.getElementById('dashboardView');
const userEmailDisplay = document.getElementById('userEmailDisplay');

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const statusMessage = document.getElementById('statusMessage');

const movieTitleInput = document.getElementById('movieTitle');
const movieRatingInput = document.getElementById('movieRating');
const movieWatchedInput = document.getElementById('movieWatched');
const addMovieBtn = document.getElementById('addMovieBtn');
const movieList = document.getElementById('movieList');

function showDashboard(userEmail) {
    authView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    userEmailDisplay.textContent = userEmail;
    passwordInput.value = "";
    fetchMovies(); 
}

function showAuthForm() {
    dashboardView.classList.add('hidden');
    authView.classList.remove('hidden');
    userEmailDisplay.textContent = "";
    movieList.innerHTML = "";
    currentUserId = null; 
}

async function checkCurrentSession() {
    try {
        const user = await account.get();
        currentUserId = user.$id; 
        showDashboard(user.email);
    } catch (error) {
        showAuthForm();
    }
}
checkCurrentSession();

// Auth
registerBtn.addEventListener('click', async () => {
    statusMessage.textContent = ""; 
    try {
        await account.create(ID.unique(), emailInput.value, passwordInput.value);
        statusMessage.style.color = "#4ade80"; 
        statusMessage.textContent = "Account registered! Click Log In.";
    } catch (error) {
        statusMessage.style.color = "#f87171"; 
        statusMessage.textContent = `Registration Error: ${error.message}`;
    }
});

loginBtn.addEventListener('click', async () => {
    statusMessage.textContent = ""; 
    try {
        await account.createEmailPasswordSession(emailInput.value, passwordInput.value);
        const user = await account.get();
        currentUserId = user.$id; // Assign ID post authorization
        showDashboard(user.email);
    } catch (error) {
        statusMessage.style.color = "#f87171"; 
        statusMessage.textContent = `Login Error: ${error.message}`;
    }
});

logoutBtn.addEventListener('click', async () => {
    statusMessage.textContent = ""; 
    try {
        await account.deleteSession('current');
        showAuthForm();
    } catch (error) {
        statusMessage.style.color = "#f87171";
        statusMessage.textContent = `Logout Error: ${error.message}`;
    }
});

// CRUD actions
async function fetchMovies() {
    if (!currentUserId) return;
    
    try {
        const response = await databases.listDocuments(
            DATABASE_ID, 
            COLLECTION_ID,
            [ Query.equal('userId', currentUserId) ]
        );
        
        movieList.innerHTML = ""; 
        
        response.documents.forEach(movie => {
            const li = document.createElement('li');
            if (movie.watched) li.classList.add('item-watched');

            const wrapper = document.createElement('div');
            wrapper.className = 'movie-meta-wrapper';

            const toggleCheck = document.createElement('input');
            toggleCheck.type = 'checkbox';
            toggleCheck.className = 'item-inline-checkbox';
            toggleCheck.checked = movie.watched;
            toggleCheck.addEventListener('change', () => toggleWatchedStatus(movie.$id, toggleCheck.checked));

            const textSpan = document.createElement('span');
            textSpan.className = 'movie-text';
            textSpan.textContent = movie.title;

            wrapper.appendChild(toggleCheck);
            wrapper.appendChild(textSpan);

            const ratingBadge = document.createElement('span');
            ratingBadge.className = 'rating-badge';
            ratingBadge.textContent = movie.rating ? '⭐ '.repeat(movie.rating).trim() : 'No Rating';
            wrapper.appendChild(ratingBadge);

            const controls = document.createElement('div');
            controls.className = 'action-controls';

            const editBtn = document.createElement('button');
            editBtn.className = 'btn-action';
            editBtn.textContent = 'Edit';
            
            editBtn.addEventListener('click', () => {
                if (editBtn.textContent === 'Edit') {
                    editBtn.textContent = 'Save';
                    editBtn.classList.add('save-hover');
                    
                    const textInput = document.createElement('input');
                    textInput.type = 'text';
                    textInput.className = 'edit-input-text';
                    textInput.value = movie.title;
                    
                    const ratingSelect = document.createElement('select');
                    ratingSelect.className = 'edit-input-select';
                    ratingSelect.innerHTML = `
                        <option value="">--</option>
                        <option value="1">⭐</option>
                        <option value="2">⭐⭐</option>
                        <option value="3">⭐⭐⭐</option>
                        <option value="4">⭐⭐⭐⭐</option>
                        <option value="5">⭐⭐⭐⭐⭐</option>
                    `;
                    ratingSelect.value = movie.rating || "";

                    wrapper.replaceChild(textInput, textSpan);
                    wrapper.replaceChild(ratingSelect, ratingBadge);
                    
                } else {
                    const updatedTitle = wrapper.querySelector('.edit-input-text').value.trim();
                    const updatedRating = wrapper.querySelector('.edit-input-select').value;
                    
                    if (updatedTitle) {
                        updateMovieEntry(movie.$id, {
                            title: updatedTitle,
                            rating: updatedRating ? parseInt(updatedRating) : null
                        });
                    }
                }
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn-action delete-hover';
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => deleteMovie(movie.$id));

            controls.appendChild(editBtn);
            controls.appendChild(deleteBtn);
            
            li.appendChild(wrapper);
            li.appendChild(controls);
            movieList.appendChild(li);
        });
    } catch (error) {
        console.error("Failed to load documents:", error);
    }
}

addMovieBtn.addEventListener('click', async () => {
    const title = movieTitleInput.value.trim();
    const ratingValue = movieRatingInput.value;
    const isWatched = movieWatchedInput.checked;
    
    if (!title || !currentUserId) return;
    statusMessage.textContent = "";

    const dataPayload = {
        title: title,
        watched: isWatched,
        rating: ratingValue ? parseInt(ratingValue) : null,
        userId: currentUserId
    };

    try {
        await databases.createDocument(DATABASE_ID, COLLECTION_ID, ID.unique(), dataPayload);
        movieTitleInput.value = "";
        movieRatingInput.value = "";
        movieWatchedInput.checked = false;
        fetchMovies(); 
    } catch (error) {
        statusMessage.style.color = "#f87171";
        statusMessage.textContent = `Database Error: ${error.message}`;
    }
});

async function updateMovieEntry(documentId, updatedFieldsMap) {
    statusMessage.textContent = "";
    try {
        await databases.updateDocument(DATABASE_ID, COLLECTION_ID, documentId, updatedFieldsMap);
        fetchMovies();
    } catch (error) {
        statusMessage.style.color = "#f87171";
        statusMessage.textContent = `Failed to update fields: ${error.message}`;
    }
}

async function toggleWatchedStatus(documentId, currentStatusValue) {
    try {
        await databases.updateDocument(DATABASE_ID, COLLECTION_ID, documentId, {
            watched: currentStatusValue
        });
        fetchMovies(); 
    } catch (error) {
        statusMessage.style.color = "#f87171";
        statusMessage.textContent = `Failed to update status: ${error.message}`;
    }
}

async function deleteMovie(documentId) {
    statusMessage.textContent = "";
    try {
        await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, documentId);fetchMovies();} 
        catch (error) {
            statusMessage.style.color = "#f87171";statusMessage.textContent = "Failed to delete document"; 
            {error.message};
        }
    }