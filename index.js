import { authorize, checkAuth, logout } from './js/auth.mjs';
import { main } from './js/main.mjs';
import { renderLoginPage } from './js/login.mjs';
import { query } from './js/query.mjs'

document.addEventListener('DOMContentLoaded', async () => {
    const content = document.querySelector('.content');
    
    // Check if we have a stored token
    const token = checkAuth();
    
    if (!token) {
        content.innerHTML = renderLoginPage();
        setupLoginHandler();
    } else {
        renderMainPage(token);
    }
});

function setupLoginHandler() {
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        const authResult = await authorize(username, password);
        //console.log("this is the auth result ,,, ", authResult)
        if (authResult.success) {
            renderMainPage(authResult.token);
        } else {
            document.querySelector('.content').innerHTML = 
                renderLoginPage(authResult.error);
            setupLoginHandler();
        }
    });
}

async function renderMainPage(token) {
    // Add logout button
    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'logout-btn';
    logoutBtn.textContent = 'Logout';
    logoutBtn.onclick = logout;
    document.body.appendChild(logoutBtn);
    
    try {
        const response = await fetch("https://learn.zone01kisumu.ke/api/graphql-engine/v1/graphql", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ query })
        });

        if (response.status === 200) {
            const data = await response.json();
            main(data);
        } else {
            logout();
        }
    } catch (e) {
        console.error(e);
        logout();
    }
}