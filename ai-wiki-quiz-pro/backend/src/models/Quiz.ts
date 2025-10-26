import mongoose from 'mongoose';
const QuestionSchema = new mongoose.Schema({ question:String, options:[String], correctIndex:Number, explanation:String },{_id:false});
const QuizSchema = new mongoose.Schema({ owner:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}, content:{type:mongoose.Schema.Types.ObjectId,ref:'Content',required:true}, questions:[QuestionSchema], lastScore:{type:Number,default:0}},{timestamps:true});
export default mongoose.model('Quiz', QuizSchema);
