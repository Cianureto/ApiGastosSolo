import 'dotenv/config';
import express from 'express';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import receitaRoutes from './routes/receitaRoutes.js';

const app = express();

app.use(express.json()); // permite ler o json do corpo das requisicoes

app.use('/auth', authRoutes);
app.use('/categories', categoryRoutes);
app.use('/receitas', receitaRoutes);

const PORT = process.env.PORT || 3000;

app.get('/', (req,res)=> {
    res.json({message: 'Api de receitas funcionando'})
})



app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});