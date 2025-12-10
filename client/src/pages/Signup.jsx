import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm';
import { AuthContext } from '../context/AuthContext';

const Signup = () => {
    const { signup } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSignup = async (data) => {
        const res = await signup(data.name, data.email, data.password);
        if (res.success) {
            navigate('/');
        } else {
            alert(res.error);
        }
    };

    return <AuthForm type="signup" onSubmit={handleSignup} />;
};

export default Signup;
