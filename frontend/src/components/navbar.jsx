import { Link } from "react-router-dom";

export default function Navbar() {
    return (
        <nav style={{ padding: "10px", background: "#eee", marginBottom: "20px" }}>
            <Link to="/" style={{ marginRight: 15 }}>Home</Link>
            <Link to="/user" style={{ marginRight: 15 }}>User</Link>
            <Link to="/mood" style={{ marginRight: 15 }}>Mood</Link>
            <Link to="/habits" style={{ marginRight: 15 }}>Habits</Link>
            <Link to="/achievements">Achievements</Link>
        </nav>
    );
}
