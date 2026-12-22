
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
import SelectProfile from "./pages/SelectProfile/SelectProfile.jsx";

function App() {
    const { user, isLoading, selectedProfile } =
        useContext(AuthContext);

    if (isLoading) {
        return <p>Loading...</p>;
    }

    const isAuthenticated = user !== null;
    const isProfileSelected = selectedProfile !== null;

    const protectedRedirect = !isAuthenticated
        ? '/login'
        : '/select-profile';

    const hasAccess = isAuthenticated && isProfileSelected;

    return (
        <Router>
            <Routes>
                <Route
                    path="/register"
                    element={
                        !isAuthenticated
                            ? <Registration />
                            : <Navigate to="/select-profile" replace />
                    }
                />

                <Route
                    path="/login"
                    element={
                        !isAuthenticated
                            ? <Login />
                            : <Navigate
                                to={isProfileSelected ? '/' : '/select-profile'}
                                replace
                            />
                    }
                />

                <Route
                    path="/activate-account"
                    element={<ActivateAccount />}
                />

                <Route
                    path="/change-password"
                    element={<ChangePassword />}
                />

                <Route
                    path="/activate"
                    element={<ActivateAccount />}
                />

                <Route
                    path="/create-profile"
                    element={
                        isAuthenticated
                            ? <CreateProfile />
                            : <Navigate to="/login" replace />
                    }
                />

                <Route
                    path="/select-profile"
                    element={
                        isAuthenticated
                            ? <SelectProfile />
                            : <Navigate to="/login" replace />
                    }
                />

                <Route
                    path="/"
                    element={
                        hasAccess
                            ? <Home />
                            : <Navigate to={protectedRedirect} replace />
                    }
                />

                <Route
                    path="/film/:id"
                    element={
                        hasAccess
                            ? <Film />
                            : <Navigate to={protectedRedirect} replace />
                    }
                />

                <Route
                    path="/profile"
                    element={
                        hasAccess
                            ? <Profile />
                            : <Navigate to={protectedRedirect} replace />
                    }
                />

                <Route
                    path="/create-film"
                    element={
                        hasAccess
                            ? <CreateFilm />
                            : <Navigate to={protectedRedirect} replace />
                    }
                />

                <Route path="*" element={<NotFound />} />
            </Routes>
        </Router>
    );
}

export default App;


