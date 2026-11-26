import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api";


export default function Login(){
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();


    async function handleSubmit(e) {
        e.preventDefault();
        setError('');

        try{
            await login(username, password);
            navigate('/documents');
        } catch (err){
            setError(err.message);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="mx-auto mt-24 flex w-80 flex-col gap-3">
            <h1 className="text-2xl font-bold">AskDocs</h1>
            <input className="rounded border p-2" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <input className="rounded border p-2" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="rounded bg-blue-600 p-2 text-white">Log In</button>
        </form>
    );
}