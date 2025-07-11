// myFunctions.js

// Function to handle the click event
export function myClickHandler() {
  // Adding and removing classes for elements with class "right-side-contact" and "video-right-sidebar"
  const rightSideContacts = document.getElementsByClassName('right-side-contact')
  const videoRightSidebars = document.getElementsByClassName(
    'video-right-sidebar'
  )

  for (let j = 0; j < rightSideContacts.length; j++) {
    rightSideContacts[j].classList.add('hide-right-sidebar')
    rightSideContacts[j].classList.remove('show-right-sidebar')
  }

  for (let k = 0; k < videoRightSidebars.length; k++) {
    videoRightSidebars[k].classList.add('hide-right-sidebar')
    videoRightSidebars[k].classList.remove('show-right-sidebar')
  }

  // Check window width and apply CSS accordingly
  if (window.innerWidth > 991 && window.innerWidth < 1201) {
    var chatElements = document.getElementsByClassName('chat')
    for (let l = 0; l < chatElements.length; l++) {
      chatElements[l].style.marginLeft = '0'
    }
  }

  if (window.innerWidth < 992) {
    var chatElements = document.getElementsByClassName('chat')
    for (let m = 0; m < chatElements.length; m++) {
      chatElements[m].classList.remove('hide-chatbar')
    }
  }


}
