import { getFirestore } from 'firebase/firestore/lite';
import { firebase } from './firebase';

const database = firebase.app ? getFirestore(firebase.app) : null;

const firestore = {
  database,
};

export { firestore };
