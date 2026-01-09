import {createBrowserRouter} from 'react-router-dom';
import App from '../App';
import Home from '../page/one/Home';
import Home1 from '../page/Two/Home1';
import List from '../page/Two/List';
import Type from '../page/Two/Type';

const router=createBrowserRouter([
    {
        path:'/',
        element:<App/>,
        children:[
            {
                path:'/home',
                element:<Home/>
            },
            {
                path:'/two',
                element:<Home1/>,
                children:[
                        {
                path:'/two/list',
                element:<List/>
            },
            {
                path:'/two/type',
                element:<Type/>
            }
                ]
            },
        
        ]
    }
])
export default router
