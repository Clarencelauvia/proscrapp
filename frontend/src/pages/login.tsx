import { FaCalendar,FaEnvelope, FaEye, FaLock,FaFacebook, FaGoogle, FaTwitter, FaClock } from "react-icons/fa";
import { Link } from "react-router-dom";
const Login = () => {

    return (
        <div className="min-h-screen bg-linear-to-br from-indigo-100 via-blue-50 to bg-purple-100
        flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/30">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-linear-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
 <span className="text-2xl text-white">
    <FaClock />
 </span>
                    </div>
                          <h1 className="text-3xl font-bold bg-linear-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
          Welcome Back
        </h1>
          <p className="text-slate-600 mt-2">Sign in to your timetable</p>

                </div>

                <form action="" className="space-y-6">
                              {/* email div  */}
                            <div className="mb-6">
          <label className="flex text-sm font-medium text-slate-700 mb-2 items-center">
           <FaEnvelope className="mr-2"/> Email</label>
         <div className="relative">
            <input type="text" className="w-full px-4 py-3 pl-12 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
         placeholder="email@example.com" />
         <FaEnvelope className="absolute left-4 top-4.5 text-gray-500"/>

         </div>
        </div >    {/* Password div  */}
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

                  <button className="w-full bg-linear-to-r from-indigo-500 to-indigo-700 text-white
                  font-semibold py-3 rounded-xl hover:from-indigo-700 hover:to-indigo-500 transition-all
                  duration-300 shadow-md hover:shadow-lg">
                    Log In
                  </button>


              <div className="flex items-center my-3">
            <div className="flex-1 h-px bg-indigo-200"></div>
            <div className="px-4 text-gray-400 text-sm">Or continue with</div>
            <div className="flex-1 h-px bg-indigo-200"></div>
          </div>

               {/* Favicons for social icons */}
          <div className="flex justify-center space-x-4 mb-5">
            <button 
              className="bg-indigo-600 hover:bg-purple-500 border cursor-pointer border-gray-400 p-3 rounded-xl text-white transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center w-12 h-12"
              aria-label="Login with Google"
            >
              <FaGoogle size={20} />
            </button>
            <button 
              className="bg-indigo-600 hover:bg-purple-500 border cursor-pointer border-gray-400 p-3 rounded-xl text-white transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center w-12 h-12"
              aria-label="Login with Facebook"
            >
              <FaFacebook size={20} />
            </button>
            <button 
              className="bg-indigo-600 hover:bg-purple-500 cursor-pointer border border-gray-400 p-3 rounded-xl text-white transition-all duration-300 transform hover:-translate-y-0.5 hover:shadow-lg flex items-center justify-center w-12 h-12"
              aria-label="Login with Twitter"
            >
              <FaTwitter size={20} />
            </button>
          </div>

          <div className="flex items-center justify-between  mt-2">
        <div className="flex items-center justify-center gap-10 mt-3">
                
                <label htmlFor="" className="">
                  <span className="text-sm text-slate-600 ">Forgot Password? 
                  <Link to={""} className="hover:text-indigo-600 text-indigo-500">
                  Click Here
                  </Link>
                  </span>
                </label>


                  <label htmlFor="" className="flex items-center ">
                   
                     <span className="ml-2 text-sm text-slate-600">
                      No Account? 
                      <Link to={"/"} className="text-indigo-500 hover:text-indigo-600">
                      Create now
                      </Link>
                     </span>
                </label>
        </div>

             </div>




                </form>




































                </div>

            </div>

        </div>
    );
};

export default Login;