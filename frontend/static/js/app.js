import router from "./router.js";
import Navbar from "./components/Navbar.js";

const { createApp } = Vue;          // Vue is also a global variable from the CDN

const app = createApp({
    components: { Navbar },
    template: `
        <div>
            <Navbar />
            <router-view />
        </div>
    `,
});

app.use(router);       // plug the router into the app
app.mount("#app");     // render the app into <div id="app"> in index.html