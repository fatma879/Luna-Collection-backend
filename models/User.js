const mongoose = require ('mongoose')
const bcrypt = require ('bcryptjs')
const userSchema = new mongoose.Schema(
    {
    name:{type:String, required:[true,"Name is required"],trim:true},
    email:{
        type:String,
        required:[true,"Email is required"],
        unique: true,
        lowercase:true,
        trim:true,
    },
    password:{type:String, required:[true, "Password is required"],minlength:8},
    role:{type:String,enum:["admin","user"],default:"user"},
    wishlist:[{type:mongoose.Schema.Types.ObjectId,ref:"Product"}],
},
{timestamps:true}
)
userSchema.pre("save",async function(){
    if(!this.isModified("password"))return;
this.password = await bcrypt.hash(this.password,10);
})
userSchema.methods.comparePassword = function(typedPassword){
    return bcrypt.compare(typedPassword, this.password)
}
module.exports = mongoose.model("User", userSchema)