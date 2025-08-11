import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Register: React.FC = () => {
    const [form, setForm] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
  });
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (res.ok) {
          setMessage('Registration successful!');
          setTimeout(() => navigate('/'), 1500);
        } else {
          const data = await res.json();
          setMessage(`Registration failed: ${data.message}`);
        }
    } catch (error) {
      console.error(error);
      setMessage('Registration failed: Network error');
    }
  };

  return (
    <div className="login-container">
        <form onSubmit={handleSubmit} className="login-form">
            <h2>CarLog Register</h2>
            <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Full Name"
                    required
                />
            </div>
            <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    required
                />
            </div>
            <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Username"
                    required
                />
            </div>
            <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Password"
                    required
                />
            </div>
            {message && <div className="error-text">{message}</div>}
            <button type="submit" className="button">Register</button>
            <button type="button" className="button" onClick={() => navigate('/')}>
                Login
            </button>
        </form>
    </div>
  );
};

export default Register;