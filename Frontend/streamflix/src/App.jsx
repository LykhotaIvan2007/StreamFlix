
import Registration from "./pages/Registration/Registration.jsx";
import Login from "./pages/Login/Login.jsx";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import Film from './pages/Film/Film.jsx';
import Home from './pages/Home/Home.jsx';
import Profile from './pages/Profile/Profile.jsx';
import CreateProfile from './pages/CreateProfile/CreateProfile.jsx';
import CreateFilm from "./pages/CreateFilm/CreateFilm";
import ActivateAccount from "./pages/ActivateAccount/ActivateAccount";
import ChangePassword from "./pages/ChangePassword/ChangePassword";
import {useContext} from "react";
import {AuthContext} from "./context/AuthContext.js";
import NotFound from './pages/NotFound/NotFound.jsx';

function App() {

    const { accessToken, isLoading } = useContext(AuthContext);

    if (isLoading) {
        return <p>Loading...</p>;
    }
    return (
        <Router>
            <Routes>
                {/* Доступны без входа */}
                <Route path="/register" element={<Registration />} />
                <Route
                    path="/login"
                    element={!accessToken ? <Login /> : <Navigate to="/" replace />}
                />
                <Route path="/create-profile" element={<CreateProfile />} />
                <Route path="/activate-account" element={<ActivateAccount />} />
                <Route path="/change-password" element={<ChangePassword />} />
                <Route path="/activate" element={<ActivateAccount />} />
                <Route path="*" element={<NotFound />} />

                {/* Требуют входа */}
                <Route
                    path="/"
                    element={accessToken ? <Home /> : <Navigate to="/login" replace />}
                />

                <Route
                    path="/film/:id"
                    element={accessToken ? <Film /> : <Navigate to="/login" replace />}
                />

                <Route
                    path="/profile"
                    element={accessToken ? <Profile /> : <Navigate to="/login" replace />}
                />

                <Route
                    path="/create-film"
                    element={accessToken ? <CreateFilm /> : <Navigate to="/login" replace />}
                />
            </Routes>
        </Router>
    );
}

export default App
