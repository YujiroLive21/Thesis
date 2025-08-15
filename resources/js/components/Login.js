import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Form, Input, Button, Alert, Card } from "antd";
import api from "./axiosInstance"; // Import the Axios instance
import "../../sass/Login.scss";

const Login = () => {
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const onFinish = async (values) => {
        setError("");
        try {
            const response = await api.post("/api/admin/login", values);
            const { access_token, user } = response.data;

            // Store token in localStorage
            localStorage.setItem("access_token", access_token);
            localStorage.setItem("user", JSON.stringify(user));

            // Set default Authorization header for future requests
            api.defaults.headers.common[
                "Authorization"
            ] = `Bearer ${access_token}`;

            navigate("/admin/dashboard");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "An error occurred. Please try again."
            );
        }
    };

    return (
        <div className="login-container">
            <Card title="Admin Login" className="login-card">
                {error && (
                    <Alert
                        message={error}
                        type="error"
                        showIcon
                        style={{ marginBottom: 16 }}
                    />
                )}
                <Form
                    name="login"
                    onFinish={onFinish}
                    layout="vertical"
                    autoComplete="off"
                >
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            {
                                required: true,
                                message: "Please input your email!",
                            },
                            {
                                type: "email",
                                message: "Please enter a valid email!",
                            },
                        ]}
                    >
                        <Input placeholder="Enter your email" />
                    </Form.Item>

                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[
                            {
                                required: true,
                                message: "Please input your password!",
                            },
                        ]}
                    >
                        <Input.Password placeholder="Enter your password" />
                    </Form.Item>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" block>
                            Login
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default Login;
