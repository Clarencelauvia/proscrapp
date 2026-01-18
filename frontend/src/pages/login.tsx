import { FaCalendar } from "react-icons/fa";

const Login = () => {

    return (
        <div className="min-h-screen bg-linear-to-br from-indigo-100 via-blue-50 to bg-purple-100
        flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/30">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-linear-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
 <span className="text-2xl text-white">
    <FaCalendar />
 </span>
                    </div>

                </div>
                </div>

            </div>

        </div>
    );
};

export default Login;