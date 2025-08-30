import { Menu, Button } from "antd";
import {
    BarChartOutlined,
    UserOutlined,
    FileTextOutlined,
    TeamOutlined,
    MonitorOutlined,
    SettingOutlined,
    LogoutOutlined,
} from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom"; // Added useLocation
import axios from "axios";
import "../../sass/sidebar.scss";

const Sidebar = ({ collapsed }) => {
    const navigate = useNavigate();
    const location = useLocation(); // Get current route

    const items = [
        {
            key: "1",
            icon: <BarChartOutlined />,
            label: "Dashboard",
            to: "/admin/dashboard",
        },
        {
            key: "2",
            icon: <UserOutlined />,
            label: "Examinee ",
            to: "/admin/examinees",
        },
        {
            key: "3",
            icon: <FileTextOutlined />,
            label: "Question ",
            to: "/admin/questions",
        },
        {
            key: "4",
            icon: <FileTextOutlined />,
            label: "Exam Results",
            to: "/admin/results",
        },
        {
            key: "5",
            icon: <TeamOutlined />,
            label: "Proctor Assignment",
            to: "/admin/proctors",
        },
        {
            key: "6",
            icon: <MonitorOutlined />,
            label: "Reports",
            to: "/admin/reports",
        },
        {
            key: "7",
            icon: <SettingOutlined />,
            label: "System Settings",
            to: "/admin/settings",
        },
    ];

    // Find the menu item that matches the current route
    const selectedKey =
        items.find((item) => item.to === location.pathname)?.key || "1";

    const handleLogout = async () => {
        try {
            await axios.post(
                "/api/admin/logout",
                {},
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem(
                            "access_token"
                        )}`,
                    },
                }
            );
            localStorage.removeItem("access_token");
            localStorage.removeItem("user");
            delete axios.defaults.headers.common["Authorization"];
            navigate("/admin/login");
        } catch (err) {
            console.error("Logout failed:", err);
            navigate("/admin/login");
        }
    };

    return (
        <div className="sidebar-container">
            <div className="menu-container">
                <div className="logo" />
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[selectedKey]} // Use dynamic selectedKeys
                    items={items}
                    onClick={({ key }) => {
                        const item = items.find((i) => i.key === key);
                        if (item?.to) navigate(item.to);
                    }}
                    style={{ flex: 1 }}
                />
            </div>
            <div className="bottom-buttons">
                <Button
                    icon={<LogoutOutlined />}
                    className="logout-button"
                    onClick={handleLogout}
                >
                    {!collapsed && "Logout"}
                </Button>
            </div>
        </div>
    );
};

export default Sidebar;
