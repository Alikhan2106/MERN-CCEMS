import express from 'express';
import {
    createClub,
    getClubs,
    updateClub,
    deleteClub,
} from '../controllers/clubController.js';

const router = express.Router(); 

//route to create a new product
router.post('/add', createClub);

// route to get all product 
router.get('/', getClubs);

//route to update a product by id
router.put('/update/:id', updateClub);

//route to delete a product by id
router.delete('/delete/:id', deleteClub);

export default router;