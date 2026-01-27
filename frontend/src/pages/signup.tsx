import { FaLock, FaEnvelope, FaUser, FaEye, FaEyeSlash  } from "react-icons/fa";
import { Link } from "react-router-dom";
const Register = () => {
    return(
        <div className="min-h-screen bg-linear-to-br from-indigo-50 via-white to-sky-50 flex items-center
        justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/40
                ">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-linear-to-br from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        PROSCRAPP
                    </h1>
                     <p className="text-slate-600 mt-2">Start organizing your schedule</p>
                </div>
                <form action="" className="space-y-6">
                    {/* fullname div  */}
                    <div className="mb-6">
                        <label htmlFor="" className=" text-sm font-medium text-slate-700 mb-2 flex items-center">
                            <FaUser className="mr-2"/>
                            Enter Full Name</label>
                                 <div className="relative">
                                     <input type="text" className="w-full px-4 py-3 pl-12 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" 
                                  placeholder="Mafopa Clarence" />
                                  <FaUser className="absolute left-4 top-4.5 text-gray-500"/>

                                 </div>
                    </div>
                    {/* email div  */}
                            <div className="mb-6">
          <label className="flex text-sm font-medium text-slate-700 mb-2 items-center">
           <FaEnvelope className="mr-2"/> Email</label>
         <div className="relative">
            <input type="text" className="w-full px-4 py-3 pl-12 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
         placeholder="email@example.com" />
         <FaEnvelope className="absolute left-4 top-4.5 text-gray-500"/>

         </div>
        </div > 
        {/* Password div  */}
            <div className="mb-6">
                  <label className="flex text-sm font-medium text-slate-700 mb-2 items-center">
                    <FaLock className="mr-2"/> 
                    Password</label>
          <div className="relative">
            <input type="text" className="w-full px-4 py-3 pl-12 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          placeholder="••••••••" />
          <FaLock className="absolute left-4 top-4.5  text-gray-500"/>
          <div className="absolute right-4 top-4.5">
            <FaEye className="text-gray-500"/>

          </div>
        </div>
          </div>
      <Link to="/timetable">
        <button className="w-full bg-linear-to-r from-indigo-600 to-purple-500 text-white font-semibold py-3 rounded-xl hover:from-indigo-700 hover:to-purple-600 transition-all duration-300 shadow-md hover:shadow-lg">
          Sign Up
        </button>
      </Link>
                </form>

                      <div className="mt-6 text-center">
        <p className="text-slate-600">
          Already have an account? 
       <Link to={"/login"}>
          <button className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors ml-3">Log In

          </button>
       
       </Link>
        </p>
      </div>

                </div>

            </div>

        </div>
    );
}
export default Register;