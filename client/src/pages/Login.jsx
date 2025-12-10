import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogin = async (data) => {
        const res = await login(data.email, data.password);
        if (res.success) {
            navigate('/');
        } else {
            alert(res.error);
        }
    };

    return <AuthForm type="login" onSubmit={handleLogin} />;
};

export default Login;
