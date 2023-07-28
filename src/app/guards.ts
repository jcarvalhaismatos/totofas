import {inject} from '@angular/core';
import {ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot} from '@angular/router';
import {map} from "rxjs";


export const loggedIn: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  let isLoggedIn: boolean = false;
  if (localStorage.getItem('name') !== null) {
    isLoggedIn = true;
  }
  if (!isLoggedIn) {
    inject(Router).navigate(['/login']);
  }
  return isLoggedIn;

}

export const notLoggedIn: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  let isLoggedIn: boolean = false;
  if (localStorage.getItem('name') !== null) {
    isLoggedIn = true;
  }
  if (isLoggedIn) {
    inject(Router).navigate(['/home']);
  }
  return !isLoggedIn;
}

export const isAdmin: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  let isAdmin: boolean = false;
  // if (localStorage.getItem('admin') !== null) {
  //   isAdmin = true;
  // }
  // if (!isAdmin) {
  //   inject(Router).navigate(['/home']);
  // }
  // TODO
  return true;
}


// export const editProject: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
//   const router = inject(Router);
//   return inject(ProjectService).canEditProject(route.params['id']).pipe( map( (canAdd: boolean) => {
//     if (!canAdd) {
//       router.navigate(['/project', route.params['id'], 'documents']);
//     }
//     return canAdd;
//   }));
// };

