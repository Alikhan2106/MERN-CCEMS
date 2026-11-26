import express from 'express';
import {
    createEvent,
    getEvents,
    updateEvent,
    deleteEvent,
} from '../controllers/eventController.js';

const router = express.Router(); 

//route to create a new product
router.post('/add', createEvent);

// route to get all product 
router.get('/', getEvents);

//route to update a product by id
router.put('/update/:id', updateEvent);

//route to delete a product by id
router.delete('/delete/:id', deleteEvent);

export default router;