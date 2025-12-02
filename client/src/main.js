import { createApp } from 'vue'
import App from './App.vue'

// import router
import router from './routers'

// import css
import 'semantic-ui-css/semantic.min.css'
//sweetalert2 library
import Swal from 'sweetalert2'

const app = createApp(App)

// use router
app.use(router)


app.config.globalProperties.$swal = Swal;

// mout the app 
app.mount('#app')