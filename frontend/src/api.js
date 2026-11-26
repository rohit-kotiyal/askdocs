import axios from "axios";

const API = "http://127.0.0.1:8000/api"


export const getToken = () => localStorage.getItem("access");

export function logout(){
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
}

export async function login(username, password) {
    try{
        const {data} = await axios.post(`${API}/auth/login/`, {username, password})
        localStorage.setItem("access", data.access)
        localStorage.setItem("refresh", data.refresh)
    } catch (err){
        throw new Error(err.response ? 'Wrong username or password' : 'Cannot reach the server')
    }
}


export const api = axios.create({baseURL: API})

api.interceptors.request.use((config) => {
    const token = getToken();
    if(token) config.headers.Authorization = `Bearer ${token}`
    return config;
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const refresh = localStorage.getItem('refresh')
    if (error.response?.status === 401 && refresh && !original._retried) {
      original._retried = true
      try {
        const { data } = await axios.post(`${API}/auth/refresh/`, { refresh })
        localStorage.setItem('access', data.access)
        return api(original)
      } catch {
        // refresh failed: fall through to logout
      }
    }
    if (error.response?.status === 401) {
      logout()
      window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)