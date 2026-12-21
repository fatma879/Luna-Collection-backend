const mongoose =require('mongoose')
const orderItemSchema = new mongoose.Schema(
    {
        product:{type:mongoose.Schema.Types.ObjectId, ref:"Product",required:true},
        name:String,
        price:Number,
        image:String,
        size:String,
        quantity:{type:Number,required:true,min:1},
    },
    { _id: false}
)
const orderSchema = new mongoose.Schema(
    {
        user:{type:mongoose.Schema.Types.ObjectId, ref:"User",required:true},
        items:[orderItemSchema],
        total:{type:Number,required:true,min:0},
        deliveryFee: { type: Number, default: 0 },
        shippingAddress:{
            fullName:{type:String,required:true},
            phone:{type:String,required:true},
            address:{type:String,required:true},
            city:{type:String,required:true},
        },
        paymentMethod:{type:String,default:"cash on delivery"},
        status:{ type:String,enum:["pending","shipped","delivered","cancelled"],default:"pending",},
    },
    {timestamps:true}
)
module.exports = mongoose.model("Order", orderSchema);