const { LoginPage } = require('../pages/login.page');
const { roleCredentials } = require('./assertions');

async function loginThroughUi(page, role) {
    const loginPage = new LoginPage(page);
    const credentials = roleCredentials(role);

    await loginPage.goto();
    await loginPage.login(credentials.email, credentials.password);
    await loginPage.expectSignedIn(role);
}

module.exports = {
    loginThroughUi,
};
